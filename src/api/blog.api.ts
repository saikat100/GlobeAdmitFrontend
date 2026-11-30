import apiClient from './client'

export const getBlogBySlug = (slug: string) =>
  apiClient.get(`/blogs/${slug}`).then((r) => r.data)

export const getBlogs = (params?: any) =>
  apiClient.get('/blogs', { params }).then((r) => r.data)
