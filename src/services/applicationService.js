import { getSupabaseClient } from '../lib/supabase';

export const APPLICATION_DOCUMENT_BUCKET = 'application-documents';
export const MAX_APPLICATION_DOCUMENT_SIZE = 20 * 1024 * 1024;

const mimeTypesByExtension = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const allowedTypesByField = {
  passport: ['image/jpeg', 'image/png'],
  identity: ['image/jpeg', 'image/png', 'application/pdf'],
  academicCertificate: ['image/jpeg', 'image/png', 'application/pdf'],
  projectWork: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
};

const documentLabels = {
  passport: 'passport photo',
  identity: 'means of ID',
  academicCertificate: 'academic certificate',
  projectWork: 'project work',
};

export function getApplicationDocumentContentType(fieldName, file) {
  const extension = file.name.toLowerCase().split('.').pop();
  const reportedType = file.type === 'application/octet-stream' ? '' : file.type;
  const contentType = reportedType === 'image/jpg'
    ? 'image/jpeg'
    : reportedType || mimeTypesByExtension[extension];

  if (!allowedTypesByField[fieldName]?.includes(contentType)) {
    throw new Error(`Choose a supported file format for the ${documentLabels[fieldName] || 'document'}.`);
  }

  if (file.size <= 0 || file.size > MAX_APPLICATION_DOCUMENT_SIZE) {
    throw new Error('Each document must be 20 MB or smaller and cannot be empty.');
  }

  return contentType;
}

export function validateApplicationDocuments(files) {
  const requiredFields = ['passport', 'identity', 'academicCertificate', 'projectWork'];

  for (const fieldName of requiredFields) {
    const file = files[fieldName];
    if (!file) {
      throw new Error('Select all four required documents before submitting.');
    }
    getApplicationDocumentContentType(fieldName, file);
  }
}

export async function createApplicationRecord(ownerId, applicationData) {
  const { data, error } = await getSupabaseClient()
    .from('applications')
    .insert({ owner_id: ownerId, application_data: applicationData })
    .select('id, reference, status, payment_status, created_at')
    .single();

  if (error) throw error;
  return data;
}

export async function uploadApplicationDocuments({
  application,
  ownerId,
  files,
  uploadedDocumentNames,
  pendingObjectPaths,
  onDocumentUploaded,
}) {
  const supabase = getSupabaseClient();

  for (const [fieldName, file] of Object.entries(files)) {
    if (!file || uploadedDocumentNames.includes(fieldName)) continue;

    const contentType = getApplicationDocumentContentType(fieldName, file);
    let objectPath = pendingObjectPaths[fieldName];
    if (!objectPath) {
      objectPath = `${ownerId}/${application.id}/${fieldName}-${crypto.randomUUID()}`;
      pendingObjectPaths[fieldName] = objectPath;
    }

    const { data: existingDocument, error: lookupError } = await supabase
      .from('application_documents')
      .select('id')
      .eq('object_path', objectPath)
      .maybeSingle();

    if (lookupError) throw lookupError;

    if (!existingDocument) {
      const leafName = objectPath.split('/').pop();
      const { data: existingObjects, error: listError } = await supabase.storage
        .from(APPLICATION_DOCUMENT_BUCKET)
        .list(`${ownerId}/${application.id}`, { search: leafName });

      if (listError) throw listError;

      const objectAlreadyUploaded = existingObjects?.some((object) => object.name === leafName);
      if (!objectAlreadyUploaded) {
        const { error: uploadError } = await supabase.storage
          .from(APPLICATION_DOCUMENT_BUCKET)
          .upload(objectPath, file, { contentType, upsert: false });

        if (uploadError) throw uploadError;
      }

      const { error: metadataError } = await supabase
        .from('application_documents')
        .insert({
          application_id: application.id,
          uploaded_by: ownerId,
          object_path: objectPath,
          file_name: file.name,
          content_type: contentType,
          file_size: file.size,
        });

      if (metadataError) throw metadataError;
    }

    onDocumentUploaded(fieldName);
  }
}

export async function getCustomerApplications(ownerId) {
  const { data, error } = await getSupabaseClient()
    .from('applications')
    .select('id, reference, status, payment_status, application_data, created_at')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function getCustomerApplication(ownerId, applicationId) {
  const supabase = getSupabaseClient();
  const [applicationResult, documentsResult, historyResult] = await Promise.all([
    supabase
      .from('applications')
      .select('id, reference, status, payment_status, application_data, created_at')
      .eq('owner_id', ownerId)
      .eq('id', applicationId)
      .maybeSingle(),
    supabase
      .from('application_documents')
      .select('id, file_name, content_type, file_size, status, object_path, created_at')
      .eq('application_id', applicationId)
      .order('created_at', { ascending: true }),
    supabase
      .from('application_status_history')
      .select('id, from_status, to_status, note, created_at')
      .eq('application_id', applicationId)
      .order('created_at', { ascending: true }),
  ]);

  if (applicationResult.error) throw applicationResult.error;
  if (documentsResult.error) throw documentsResult.error;
  if (historyResult.error) throw historyResult.error;
  if (!applicationResult.data) return null;

  return {
    ...applicationResult.data,
    documents: documentsResult.data,
    history: historyResult.data,
  };
}

export async function createApplicationDocumentDownloadUrl(objectPath) {
  const { data, error } = await getSupabaseClient()
    .storage
    .from(APPLICATION_DOCUMENT_BUCKET)
    .createSignedUrl(objectPath, 60);

  if (error) throw error;
  return data.signedUrl;
}
