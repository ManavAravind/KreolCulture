import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  ExternalLink,
  Eye,
  Inbox,
  LayoutDashboard,
  Pencil,
  Plus,
  Share2,
  ShoppingBag,
  Trash2,
  Users,
} from "lucide-react";
import { ProductFormModal } from "../components/ProductFormModal.jsx";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/StatusFeedback.jsx";
import { StoryEditorModal } from "../components/StoryEditorModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { fetchAdminStats } from "../services/adminService.js";
import {
  deleteContactMessage,
  fetchContactMessages,
  updateContactStatus,
} from "../services/contactService.js";
import {
  createProduct,
  deleteProduct,
  fetchAdminProducts,
  updateProduct,
} from "../services/productService.js";
import {
  createStory,
  deleteStory,
  fetchAdminStories,
  updateStory,
  updateStoryStatus,
} from "../services/storyService.js";
import {
  CONTACT_STATUSES,
  STORY_CATEGORIES,
  formatCurrency,
  formatEditorialDate,
} from "../utils/formatters.js";

const TABS = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "stories", label: "Stories", Icon: BookOpen },
  { id: "products", label: "Shop Products", Icon: ShoppingBag },
  { id: "contacts", label: "Contact Inbox", Icon: Inbox },
];

export const AdminDashboardPage = () => {
  const { token } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("overview");

  // Overview stats
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);

  // Stories state
  const [stories, setStories] = useState([]);
  const [storiesLoading, setStoriesLoading] = useState(false);
  const [storiesError, setStoriesError] = useState(null);
  const [storyStatusFilter, setStoryStatusFilter] = useState("");
  const [storyCategoryFilter, setStoryCategoryFilter] = useState("");
  const [storySearch, setStorySearch] = useState("");
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [editingStory, setEditingStory] = useState(null);
  const [storySubmitting, setStorySubmitting] = useState(false);
  const [storyApiErrors, setStoryApiErrors] = useState({});
  const [storyFormError, setStoryFormError] = useState("");

  // Products state
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productSubmitting, setProductSubmitting] = useState(false);
  const [productApiErrors, setProductApiErrors] = useState({});
  const [productFormError, setProductFormError] = useState("");

  // Contacts state
  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactsError, setContactsError] = useState(null);
  const [contactStatusFilter, setContactStatusFilter] = useState("");

  const loadStats = useCallback(async () => {
    if (!token) return;
    setStatsLoading(true);
    setStatsError(null);
    try {
      const data = await fetchAdminStats(token);
      setStats(data);
    } catch (err) {
      setStatsError(err.message || "Unable to load admin metrics.");
    } finally {
      setStatsLoading(false);
    }
  }, [token]);

  const loadStories = useCallback(async () => {
    if (!token) return;
    setStoriesLoading(true);
    setStoriesError(null);
    try {
      const data = await fetchAdminStories(
        {
          status: storyStatusFilter,
          category: storyCategoryFilter,
          search: storySearch,
        },
        token
      );
      setStories(data?.stories || []);
    } catch (err) {
      setStoriesError(err.message || "Unable to load stories.");
    } finally {
      setStoriesLoading(false);
    }
  }, [token, storyStatusFilter, storyCategoryFilter, storySearch]);

  const loadProducts = useCallback(async () => {
    if (!token) return;
    setProductsLoading(true);
    setProductsError(null);
    try {
      const data = await fetchAdminProducts(token);
      setProducts(data?.products || []);
    } catch (err) {
      setProductsError(err.message || "Unable to load products.");
    } finally {
      setProductsLoading(false);
    }
  }, [token]);

  const loadContacts = useCallback(async () => {
    if (!token) return;
    setContactsLoading(true);
    setContactsError(null);
    try {
      const data = await fetchContactMessages(
        { status: contactStatusFilter },
        token
      );
      setContacts(data?.submissions || []);
    } catch (err) {
      setContactsError(err.message || "Unable to load contact messages.");
    } finally {
      setContactsLoading(false);
    }
  }, [token, contactStatusFilter]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (activeTab === "stories") loadStories();
  }, [activeTab, loadStories]);

  useEffect(() => {
    if (activeTab === "products") loadProducts();
  }, [activeTab, loadProducts]);

  useEffect(() => {
    if (activeTab === "contacts") loadContacts();
  }, [activeTab, loadContacts]);

  // Story handlers
  const openNewStoryModal = () => {
    setActiveTab("stories");
    setEditingStory(null);
    setStoryApiErrors({});
    setStoryFormError("");
    setStoryModalOpen(true);
  };

  const openEditStoryModal = (story) => {
    setEditingStory(story);
    setStoryApiErrors({});
    setStoryFormError("");
    setStoryModalOpen(true);
  };

  const handleSaveStory = async (payload) => {
    setStorySubmitting(true);
    setStoryApiErrors({});
    setStoryFormError("");
    try {
      if (editingStory?._id) {
        await updateStory(editingStory._id, payload, token);
        showToast("Story updated.", "success");
      } else {
        await createStory(payload, token);
        showToast("Story created.", "success");
      }
      setStoryModalOpen(false);
      await Promise.all([loadStories(), loadStats()]);
    } catch (err) {
      setStoryApiErrors(err.errors || {});
      setStoryFormError(err.message || "Could not save story.");
    } finally {
      setStorySubmitting(false);
    }
  };

  const handleToggleStoryStatus = async (story) => {
    const nextStatus = story.status === "published" ? "draft" : "published";
    try {
      await updateStoryStatus(story._id, nextStatus, token);
      showToast(
        nextStatus === "published"
          ? "Story published."
          : "Story moved to drafts.",
        "success"
      );
      await Promise.all([loadStories(), loadStats()]);
    } catch (err) {
      showToast(err.message || "Could not update story status.", "error");
    }
  };

  const handleDeleteStory = async (story) => {
    if (
      !window.confirm(
        `Delete "${story.title}"? This will also remove it from any reader bookmarks.`
      )
    ) {
      return;
    }

    try {
      await deleteStory(story._id, token);
      showToast("Story deleted.", "success");
      await Promise.all([loadStories(), loadStats()]);
    } catch (err) {
      showToast(err.message || "Could not delete story.", "error");
    }
  };

  // Product handlers
  const openNewProductModal = () => {
    setActiveTab("products");
    setEditingProduct(null);
    setProductApiErrors({});
    setProductFormError("");
    setProductModalOpen(true);
  };

  const openEditProductModal = (product) => {
    setEditingProduct(product);
    setProductApiErrors({});
    setProductFormError("");
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (payload) => {
    setProductSubmitting(true);
    setProductApiErrors({});
    setProductFormError("");
    try {
      if (editingProduct?._id) {
        await updateProduct(editingProduct._id, payload, token);
        showToast("Product updated.", "success");
      } else {
        await createProduct(payload, token);
        showToast("Product created.", "success");
      }
      setProductModalOpen(false);
      await Promise.all([loadProducts(), loadStats()]);
    } catch (err) {
      setProductApiErrors(err.errors || {});
      setProductFormError(err.message || "Could not save product.");
    } finally {
      setProductSubmitting(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the shop?`)) {
      return;
    }
    try {
      await deleteProduct(product._id, token);
      showToast("Product deleted.", "success");
      await Promise.all([loadProducts(), loadStats()]);
    } catch (err) {
      showToast(err.message || "Could not delete product.", "error");
    }
  };

  // Contact handlers
  const handleContactStatusChange = async (submission, nextStatus) => {
    try {
      await updateContactStatus(submission._id, nextStatus, token);
      showToast(`Inquiry marked as "${nextStatus}".`, "success");
      await Promise.all([loadContacts(), loadStats()]);
    } catch (err) {
      showToast(err.message || "Could not update inquiry status.", "error");
    }
  };

  const handleDeleteContact = async (submission) => {
    if (
      !window.confirm(
        `Delete inquiry "${submission.subject}" from ${submission.name}?`
      )
    ) {
      return;
    }
    try {
      await deleteContactMessage(submission._id, token);
      showToast("Inquiry deleted.", "success");
      await Promise.all([loadContacts(), loadStats()]);
    } catch (err) {
      showToast(err.message || "Could not delete inquiry.", "error");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            Editorial &amp; Commerce Console
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
            Editor Desk
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={openNewStoryModal}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-terracotta"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Story
          </button>

          <button
            type="button"
            onClick={openNewProductModal}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-teal hover:text-teal"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Product
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-line pb-3">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                isActive
                  ? "bg-ink text-ivory"
                  : "border border-line bg-white/75 text-ink hover:border-terracotta hover:text-terracotta"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
              {id === "contacts" && stats?.contacts?.unread > 0 && (
                <span className="rounded-full bg-terracotta px-1.5 py-0.5 text-[10px] text-ivory">
                  {stats.contacts.unread}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === "overview" && (
        <div className="mt-8">
          {statsLoading ? (
            <LoadingState message="Loading editorial statistics..." />
          ) : statsError ? (
            <ErrorState message={statsError} onRetry={loadStats} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-line bg-white/80 p-6 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                  <span>Total Stories</span>
                  <BookOpen className="h-4 w-4 text-teal" aria-hidden="true" />
                </div>
                <p className="mt-3 font-display text-3xl font-bold text-ink">
                  {stats?.stories?.total ?? 0}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {stats?.stories?.published ?? 0} published •{" "}
                  {stats?.stories?.drafts ?? 0} drafts
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-white/80 p-6 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                  <span>Total Story Views</span>
                  <Eye className="h-4 w-4 text-teal" aria-hidden="true" />
                </div>
                <p className="mt-3 font-display text-3xl font-bold text-ink">
                  {stats?.stories?.totalViews ?? 0}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Across published dispatches
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-white/80 p-6 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                  <span>Total Story Shares</span>
                  <Share2
                    className="h-4 w-4 text-terracotta"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 font-display text-3xl font-bold text-ink">
                  {stats?.stories?.totalShares ?? 0}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Reader shares &amp; link copies
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-white/80 p-6 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                  <span>Shop Catalog</span>
                  <ShoppingBag
                    className="h-4 w-4 text-terracotta"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 font-display text-3xl font-bold text-ink">
                  {stats?.products?.total ?? 0}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {stats?.products?.inStock ?? 0} currently in stock
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-white/80 p-6 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                  <span>Contact Inbox</span>
                  <Inbox className="h-4 w-4 text-terracotta" aria-hidden="true" />
                </div>
                <p className="mt-3 font-display text-3xl font-bold text-ink">
                  {stats?.contacts?.unread ?? 0}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Unread of {stats?.contacts?.total ?? 0} total inquiries
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-white/80 p-6 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                  <span>Registered Readers</span>
                  <Users className="h-4 w-4 text-teal" aria-hidden="true" />
                </div>
                <p className="mt-3 font-display text-3xl font-bold text-ink">
                  {stats?.readers ?? 0}
                </p>
                <p className="mt-1 text-xs text-muted">Active reader accounts</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STORIES TAB */}
      {activeTab === "stories" && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white/75 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2.5">
              <select
                aria-label="Filter stories by status"
                value={storyStatusFilter}
                onChange={(e) => setStoryStatusFilter(e.target.value)}
                className="rounded-full border border-line bg-ivory px-3.5 py-2 text-xs font-medium text-ink focus:border-teal focus:outline-none"
              >
                <option value="">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>

              <select
                aria-label="Filter stories by category"
                value={storyCategoryFilter}
                onChange={(e) => setStoryCategoryFilter(e.target.value)}
                className="rounded-full border border-line bg-ivory px-3.5 py-2 text-xs font-medium text-ink focus:border-teal focus:outline-none"
              >
                <option value="">All Categories</option>
                {STORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <input
                type="search"
                value={storySearch}
                onChange={(e) => setStorySearch(e.target.value)}
                placeholder="Filter by title or author..."
                aria-label="Filter stories by search"
                className="rounded-full border border-line bg-ivory px-4 py-2 text-xs text-ink focus:border-teal focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={openNewStoryModal}
              className="inline-flex items-center gap-1.5 self-start rounded-full bg-ink px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-terracotta md:self-auto"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Story
            </button>
          </div>

          {storiesLoading ? (
            <LoadingState message="Loading editorial stories..." />
          ) : storiesError ? (
            <ErrorState message={storiesError} onRetry={loadStories} />
          ) : stories.length === 0 ? (
            <EmptyState
              title="No stories match"
              message="Try clearing filters or compose a new story."
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-line bg-white/85 shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-sand/65 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Author</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Views</th>
                    <th className="px-4 py-3">Shares</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {stories.map((story) => (
                    <tr key={story._id} className="hover:bg-sand/30">
                      <td className="max-w-xs px-4 py-3.5">
                        <p className="font-display font-semibold text-ink">
                          {story.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {story.featured ? "Featured • " : ""}
                          {formatEditorialDate(
                            story.publishedAt || story.updatedAt
                          )}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-teal">
                        {story.category}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted">
                        {story.authorName}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                            story.status === "published"
                              ? "bg-teal/15 text-teal"
                              : "bg-terracotta/15 text-terracotta"
                          }`}
                        >
                          {story.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink">
                        {story.views ?? 0}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink">
                        {story.shares ?? 0}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <Link
                            to={`/stories/${story.slug}`}
                            className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-ink transition hover:border-teal hover:text-teal"
                          >
                            <ExternalLink
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            Preview
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleToggleStoryStatus(story)}
                            className="rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-ink transition hover:border-terracotta hover:text-terracotta"
                          >
                            {story.status === "published"
                              ? "Unpublish"
                              : "Publish"}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditStoryModal(story)}
                            aria-label={`Edit ${story.title}`}
                            className="rounded-full border border-line p-1.5 text-ink transition hover:border-teal hover:text-teal"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteStory(story)}
                            aria-label={`Delete ${story.title}`}
                            className="rounded-full border border-line p-1.5 text-muted transition hover:border-terracotta hover:text-terracotta"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SHOP PRODUCTS TAB */}
      {activeTab === "products" && (
        <div className="mt-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-ink">
              Shop Inventory
            </h2>
            <button
              type="button"
              onClick={openNewProductModal}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-terracotta"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Product
            </button>
          </div>

          {productsLoading ? (
            <LoadingState message="Loading shop products..." />
          ) : productsError ? (
            <ErrorState message={productsError} onRetry={loadProducts} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products yet"
              message="Add your first magazine issue, book, print, or merch item."
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-line bg-white/85 shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-sand/65 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-sand/30">
                      <td className="px-4 py-3.5">
                        <p className="font-display font-semibold text-ink">
                          {product.name}
                        </p>
                        {product.edition && (
                          <p className="mt-0.5 text-[11px] text-muted">
                            {product.edition}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-teal">
                        {product.category}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-ink">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            product.inStock
                              ? "bg-teal/15 text-teal"
                              : "bg-terracotta/15 text-terracotta"
                          }`}
                        >
                          {product.inStock ? "In Stock" : "Out of Stock"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProductModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="rounded-full border border-line p-1.5 text-ink transition hover:border-teal hover:text-teal"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            aria-label={`Delete ${product.name}`}
                            className="rounded-full border border-line p-1.5 text-muted transition hover:border-terracotta hover:text-terracotta"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* CONTACT INBOX TAB */}
      {activeTab === "contacts" && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-ink">
              Reader &amp; Press Inquiries
            </h2>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setContactStatusFilter("")}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  !contactStatusFilter
                    ? "border-ink bg-ink text-ivory"
                    : "border-line bg-white text-ink hover:border-teal"
                }`}
              >
                All
              </button>
              {CONTACT_STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setContactStatusFilter(status)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                    contactStatusFilter === status
                      ? "border-terracotta bg-terracotta text-ivory"
                      : "border-line bg-white text-ink hover:border-terracotta"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {contactsLoading ? (
            <LoadingState message="Loading contact inbox..." />
          ) : contactsError ? (
            <ErrorState message={contactsError} onRetry={loadContacts} />
          ) : contacts.length === 0 ? (
            <EmptyState
              title="Inbox is empty"
              message="No inquiries match this status filter."
            />
          ) : (
            <div className="space-y-4">
              {contacts.map((item) => (
                <article
                  key={item._id}
                  className="rounded-2xl border border-line bg-white/85 p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal">
                          {item.topic || "General Inquiry"}
                        </span>
                        <span className="text-xs text-muted">
                          {formatEditorialDate(item.createdAt)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-ink">
                        {item.subject}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted">
                        From{" "}
                        <span className="font-semibold text-ink">
                          {item.name}
                        </span>{" "}
                        ({item.email})
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start">
                      <select
                        aria-label={`Status for ${item.subject}`}
                        value={item.status}
                        onChange={(e) =>
                          handleContactStatusChange(item, e.target.value)
                        }
                        className="rounded-full border border-line bg-ivory px-3 py-1.5 text-xs font-semibold capitalize text-ink focus:border-teal focus:outline-none"
                      >
                        {CONTACT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDeleteContact(item)}
                        aria-label={`Delete inquiry ${item.subject}`}
                        className="rounded-full border border-line p-1.5 text-muted transition hover:border-terracotta hover:text-terracotta"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 rounded-xl border border-line bg-ivory/65 p-3.5 text-sm leading-relaxed text-ink">
                    {item.message}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <StoryEditorModal
        isOpen={storyModalOpen}
        story={editingStory}
        onClose={() => setStoryModalOpen(false)}
        onSubmit={handleSaveStory}
        submitting={storySubmitting}
        apiErrors={storyApiErrors}
        formError={storyFormError}
      />

      <ProductFormModal
        isOpen={productModalOpen}
        product={editingProduct}
        onClose={() => setProductModalOpen(false)}
        onSubmit={handleSaveProduct}
        submitting={productSubmitting}
        apiErrors={productApiErrors}
        formError={productFormError}
      />
    </div>
  );
};
