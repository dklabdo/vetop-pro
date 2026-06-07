import { useEffect, useMemo, useState } from 'react'
import Icon from '../components/Icon'
import { blogsApi, extractMessage, validateBlog } from '../logic'

function toBlogRow(blog = {}, index = 0) {
  return {
    id: blog.id || blog.blogId || `BLOG-${index + 1}`,
    title: blog.title || 'Untitled blog',
    content: blog.content || '',
    summary: blog.summary || '',
    tags: blog.tags || '',
    createdAt: blog.createdAt || blog.date || blog.updatedAt || null,
    author:
      blog.authorName ||
      blog.author?.fullName ||
      blog.user?.fullName ||
      blog.vet?.fullName ||
      'Vet',
    status: blog.status || blog.state || 'published',
  }
}

const formatDateTime = value => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString()
}

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState('feed')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [blogs, setBlogs] = useState([])
  const [submitLoading, setSubmitLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitMessage, setSubmitMessage] = useState('')
  const [blogErrors, setBlogErrors] = useState({})
  const [blogForm, setBlogForm] = useState({
    title: '',
    content: '',
    summary: '',
    tags: '',
    coverImage: null,
  })

  const loadBlogs = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await blogsApi.getAllBlogs()
      setBlogs((Array.isArray(data) ? data : []).map(toBlogRow))
    } catch (err) {
      setError(extractMessage(err?.payload) || err?.message || 'Unable to load blogs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBlogs()
  }, [])

  const filteredBlogs = useMemo(() => {
    const term = search.toLowerCase().trim()
    if (!term) return blogs
    return blogs.filter(blog => {
      const haystack = [
        blog.title,
        blog.summary,
        blog.content,
        blog.author,
        blog.tags,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(term)
    })
  }, [blogs, search])

  const submitBlog = async () => {
    const validation = validateBlog(blogForm)
    setBlogErrors(validation)
    if (Object.keys(validation).length) return

    try {
      setSubmitLoading(true)
      setSubmitError('')
      setSubmitMessage('')
      await blogsApi.createBlog(blogForm)
      setSubmitMessage('Blog posted successfully.')
      setBlogForm({
        title: '',
        content: '',
        summary: '',
        tags: '',
        coverImage: null,
      })
      await loadBlogs()
      setActiveTab('feed')
    } catch (err) {
      setSubmitError(extractMessage(err?.payload) || err?.message || 'Unable to publish blog.')
    } finally {
      setSubmitLoading(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row gap-5">
      <div className="flex-1 min-w-0">
        <div className="card">
          <div className="flex flex-col items-center gap-3 mb-4 flex-wrap">
            <div className="relative flex-1 w-full">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Icon name="search" size={16} />
              </span>
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search blog title, content, tag..."
                className="w-full py-2.5 px-4 pl-9 border border-gray-200 rounded-full text-sm outline-none font-nunito focus:border-teal transition-colors"
              />
            </div>
            

            <div className="flex w-full bg-gray-100 rounded-3xl p-1 gap-1">
              <button
                className={`tab-btn w-1/2 ${activeTab === 'feed' ? 'active' : ''}`}
                style={{ padding: '5px 16px', fontSize: 13 }}
                onClick={() => setActiveTab('feed')}
              >
                Blog Feed
              </button>
              <button
                className={`tab-btn w-1/2 ${activeTab === 'create' ? 'active' : ''}`}
                style={{ padding: '5px 16px', fontSize: 13 }}
                onClick={() => setActiveTab('create')}
              >
                Add Blog
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 text-red-600 px-3 py-2 text-sm">
              {error}
            </div>
          )}

          {activeTab === 'feed' ? (
            loading ? (
              <div className="py-10 text-center text-gray-500">Loading blogs...</div>
            ) : !filteredBlogs.length ? (
              <div className="py-10 text-center text-gray-500">No blogs found.</div>
            ) : (
              <div className="space-y-3">
                {filteredBlogs.map((blog, index) => (
                  <div key={blog.id || index} className="border border-gray-200 rounded-xl p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="text-sm font-bold text-teal">{blog.title}</div>
                      <div className="text-xs text-gray-400">{formatDateTime(blog.createdAt)}</div>
                    </div>
                    <div className="text-xs text-gray-500 mb-2">
                      By {blog.author} • {blog.status}
                    </div>
                    {blog.summary && (
                      <p className="text-sm text-gray-700 mb-2 line-clamp-2">{blog.summary}</p>
                    )}
                    <p className="text-xs text-gray-600 line-clamp-4">{blog.content || 'No content'}</p>
                    {blog.tags && (
                      <div className="mt-2 text-xs text-teal">Tags: {blog.tags}</div>
                    )}
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-3 max-w-2xl">
              {submitError && <p className="text-sm text-red-500">{submitError}</p>}
              {submitMessage && <p className="text-sm text-green-600">{submitMessage}</p>}

              <div>
                <label className="block text-xs text-gray-500 mb-1">Title *</label>
                <input
                  className="modal-input"
                  value={blogForm.title}
                  onChange={event => setBlogForm(prev => ({ ...prev, title: event.target.value }))}
                  placeholder="Write blog title"
                />
                {blogErrors.title && <p className="text-xs text-red-500 mt-1">{blogErrors.title}</p>}
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Summary</label>
                <input
                  className="modal-input"
                  value={blogForm.summary}
                  onChange={event => setBlogForm(prev => ({ ...prev, summary: event.target.value }))}
                  placeholder="Short summary"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Content *</label>
                <textarea
                  className="modal-input w-full"
                  rows={7}
                  value={blogForm.content}
                  onChange={event => setBlogForm(prev => ({ ...prev, content: event.target.value }))}
                  placeholder="Write blog content"
                />
                {blogErrors.content && <p className="text-xs text-red-500 mt-1">{blogErrors.content}</p>}
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Tags</label>
                <input
                  className="modal-input"
                  value={blogForm.tags}
                  onChange={event => setBlogForm(prev => ({ ...prev, tags: event.target.value }))}
                  placeholder="example: pets, nutrition, surgery"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Cover Image</label>
                <input
                  type="file"
                  className="text-xs"
                  onChange={event => setBlogForm(prev => ({ ...prev, coverImage: event.target.files?.[0] || null }))}
                />
              </div>

              <div className="flex gap-2">
                <button className="btn btn-outline" onClick={() => setBlogForm({ title: '', content: '', summary: '', tags: '', coverImage: null })} disabled={submitLoading}>
                  Clear
                </button>
                <button className="btn btn-teal" onClick={submitBlog} disabled={submitLoading}>
                  {submitLoading ? 'Publishing...' : 'Publish Blog'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:w-[300px] flex-shrink-0">
        <div className="card">
          <div className="font-extrabold text-lg text-navy mb-1.5">Blog Overview</div>
          <div className="text-xs text-gray-500 mb-4">
            Vet dashboard community area is focused on professional blog content only.
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Total blogs</span>
              <strong className="text-navy">{blogs.length}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Showing</span>
              <strong className="text-navy">{filteredBlogs.length}</strong>
            </div>
          </div>
          <button className="btn btn-outline w-full justify-center mt-4" onClick={loadBlogs}>
            Refresh blogs
          </button>
        </div>
      </div>
    </div>
  )
}

