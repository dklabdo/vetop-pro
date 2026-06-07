import { asArray, request, unwrapData } from './http'
import { sanitizeText } from './validation'

function toBlogFormData(values = {}) {
  const formData = new FormData()
  if (values.coverImage instanceof File) formData.append('coverImage', values.coverImage)
  formData.append('title', sanitizeText(values.title))
  formData.append('content', sanitizeText(values.content))
  formData.append('summary', sanitizeText(values.summary))
  formData.append('tags', sanitizeText(values.tags))
  return formData
}

export async function createBlog(values) {
  const payload = await request('/blogs', {
    method: 'POST',
    body: toBlogFormData(values),
  })
  return unwrapData(payload)
}

export async function getAllBlogs() {
  // The exported docs had an empty URL for "get all blogs"; backend convention resolves to /blogs.
  const payload = await request('/blogs')
  return asArray(payload)
}

export async function approveBlog(blogId) {
  const payload = await request(`/blogs/${blogId}/approved`, { method: 'PATCH' })
  return unwrapData(payload)
}

export async function rejectBlog(blogId) {
  const payload = await request(`/blogs/${blogId}/reject`, { method: 'PATCH' })
  return unwrapData(payload)
}

