import { supabase } from './supabase'
import type { UploadedDataset } from '../types'

export async function getDatasets() {
  const { data, error } = await supabase
    .from('uploaded_datasets')
    .select('*')
    .order('uploaded_at', { ascending: false })
  if (error) throw error
  return data as UploadedDataset[]
}

export async function uploadDataset(file: File, userId: string) {
  const fileName = `${Date.now()}_${file.name}`
  const bucketPath = `datasets/${fileName}`

  const { error: uploadError } = await supabase.storage
    .from('crime-datasets')
    .upload(bucketPath, file)

  if (uploadError) throw uploadError

  const { data: urlData } = supabase.storage
    .from('crime-datasets')
    .getPublicUrl(bucketPath)

  const { data, error } = await supabase
    .from('uploaded_datasets')
    .insert({
      uploaded_by: userId,
      file_name: file.name,
      file_url: urlData.publicUrl,
      bucket_path: bucketPath,
      upload_status: 'pending',
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteDataset(id: string, bucketPath: string) {
  await supabase.storage.from('crime-datasets').remove([bucketPath])
  const { error } = await supabase
    .from('uploaded_datasets')
    .delete()
    .eq('id', id)
  if (error) throw error
}