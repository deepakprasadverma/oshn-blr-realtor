import { useEffect, useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import logo from "../assets/Oshn_logo.png";
import { API_ENDPOINTS } from "../config/api";
import {
  getStoredProperties,
  addCustomProperty,
  updateCustomProperty,
  deleteCustomProperty,
  resetPropertiesToDefault,
} from "../data/propertiesData";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("properties"); // 'properties' | 'enquiries' | 'system'
  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Property Filters
  const [propertySearch, setPropertySearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Lead Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [systemStats, setSystemStats] = useState(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditPriceModalOpen, setIsEditPriceModalOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);

  // Edit price form state
  const [editPriceForm, setEditPriceForm] = useState({
    price: "",
    priceNum: 0,
    pricePerSqft: "",
    status: "",
    bhk: "",
    sqft: "",
  });

  // Add property form state
  const initialNewPropState = {
    name: "",
    builder: "Prestige Group",
    type: "Apartment",
    locality: "Whitefield",
    zone: "East Bangalore",
    price: "₹85 Lakhs Onwards",
    priceNum: 8500000,
    pricePerSqft: "₹6,800 / sq.ft",
    bhk: "2, 3 BHK",
    sqft: "1,200 - 1,800 Sq.ft",
    status: "Ready to Move",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1000",
    isFeatured: true,
    isNewLaunch: false,
    isLuxury: false,
    rera: "PRM/KA/RERA/1251/2026",
  };
  const [newPropertyForm, setNewPropertyForm] = useState(initialNewPropState);

  const navigate = useNavigate();

  // Authentication check
  const token = localStorage.getItem("oshn_admin_token");
  const storedUser = localStorage.getItem("oshn_admin_user");
  const adminUser = storedUser ? JSON.parse(storedUser) : null;
  const isSuperAdmin = adminUser?.role === "superadmin";

  useEffect(() => {
    if (!token) {
      navigate("/admin/login");
    }
  }, [token, navigate]);

  const showNotification = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleLogout = () => {
    localStorage.removeItem("oshn_admin_token");
    localStorage.removeItem("oshn_admin_user");
    navigate("/admin/login");
  };

  // Hydrate properties from client storage and sync from MongoDB
  const loadProperties = async () => {
    const list = getStoredProperties();
    setProperties([...list]);

    try {
      const res = await fetch(API_ENDPOINTS.PROPERTIES);
      const data = await res.json();
      if (data.success && Array.isArray(data.properties) && data.properties.length > 0) {
        const serverProps = data.properties.map((p) => ({
          ...p,
          id: p.id || p._id,
          price: p.priceDisplay || p.price,
          priceNum: typeof p.price === "number" ? p.price : (p.priceNum || 5000000),
        }));
        saveStoredProperties(serverProps);
        setProperties([...serverProps]);
      }
    } catch (err) {
      console.log("Using cached/local properties:", err.message);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  // Sample fallback enquiries if backend is offline
  const sampleEnquiries = useMemo(
    () => [
      {
        _id: "demo-1",
        name: "Rajesh Kumar",
        email: "rajesh.k@gmail.com",
        phone: "+91 98450 12345",
        message: "Looking for 3 BHK apartment in Whitefield near ITPL. Budget around 1.2 Cr.",
        createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      },
      {
        _id: "demo-2",
        name: "Sneha Reddy",
        email: "sneha.reddy@outlook.com",
        phone: "+91 97401 98765",
        message: "Interested in Prestige Golfshire Villa site visit this Saturday morning.",
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
      {
        _id: "demo-3",
        name: "Vikram Malhotra",
        email: "vikram.m@techcorp.com",
        phone: "+91 99001 54321",
        message: "Want to book 2400 sq.ft plot in Devanahalli for immediate investment.",
        createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      },
    ],
    []
  );

  // Fetch enquiries with auth token
  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_ENDPOINTS.ADMIN_ENQUIRIES, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      const data = await response.json();

      if (data.success && data.enquiries && data.enquiries.length > 0) {
        setEnquiries(data.enquiries);
      } else {
        setEnquiries(sampleEnquiries);
      }
    } catch {
      setEnquiries(sampleEnquiries);
    } finally {
      setLoading(false);
    }
  };

  // Fetch system stats for super admin
  const fetchSystemStats = async () => {
    if (!isSuperAdmin) return;
    try {
      const response = await fetch(API_ENDPOINTS.ADMIN_STATS, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setSystemStats(data.stats);
      }
    } catch {
      setSystemStats({
        serverUptime: "Active",
        nodeVersion: "v20.x",
        memoryUsageMb: "48.2",
        developedBy: "Syntrixad",
        dbStatus: "Fallback Offline Mode",
      });
    }
  };

  useEffect(() => {
    if (token) {
      fetchEnquiries();
      fetchSystemStats();
    }
  }, [token]);

  // -------------------------------------------------------------
  // PROPERTY ACTIONS: ADD, REMOVE (DELETE), PRICE UPDATE, RESET
  // -------------------------------------------------------------

  // Open Edit Price & Details Modal
  const handleOpenPriceModal = (prop) => {
    setSelectedProperty(prop);
    setEditPriceForm({
      price: prop.price || "",
      priceNum: prop.priceNum || 0,
      pricePerSqft: prop.pricePerSqft || "",
      status: prop.status || "Ready to Move",
      bhk: prop.bhk || "",
      sqft: prop.sqft || "",
    });
    setIsEditPriceModalOpen(true);
  };

  // Save Price and Details Update
  const handleSavePriceUpdate = async (e) => {
    e.preventDefault();
    if (!selectedProperty) return;

    try {
      const updatedFields = {
        price: editPriceForm.price,
        priceNum: Number(editPriceForm.priceNum) || 0,
        pricePerSqft: editPriceForm.pricePerSqft,
        status: editPriceForm.status,
        bhk: editPriceForm.bhk,
        sqft: editPriceForm.sqft,
      };

      // 1. Update client storage & in-memory data
      const updatedList = updateCustomProperty(selectedProperty.id, updatedFields);
      setProperties([...updatedList]);

      // 2. Sync with backend API if online
      try {
        await fetch(`${API_ENDPOINTS.PROPERTIES}/${selectedProperty.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updatedFields),
        });
      } catch (backendErr) {
        console.log("Backend offline, client storage updated:", backendErr.message);
      }

      setIsEditPriceModalOpen(false);
      showNotification(`Price updated for "${selectedProperty.name}"!`);
    } catch (err) {
      alert("Failed to update price: " + err.message);
    }
  };

  // Handle Add New Property
  const handleAddNewProperty = async (e) => {
    e.preventDefault();
    if (!newPropertyForm.name.trim()) {
      alert("Please enter property name/title.");
      return;
    }

    try {
      const generatedId =
        newPropertyForm.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") +
        "-" +
        Date.now().toString().slice(-4);

      const newProperty = {
        ...newPropertyForm,
        id: generatedId,
        builderLogo: "🏢",
        location: `${newPropertyForm.locality}, Bangalore`,
        rating: 4.8,
        priceNum: Number(newPropertyForm.priceNum) || 5000000,
        gallery: [
          newPropertyForm.image,
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600",
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600",
        ],
        highlights: [
          `Prime location in ${newPropertyForm.locality}`,
          "High capital appreciation potential",
          "World-class modern clubhouse amenities",
          "RERA approved development",
        ],
        amenities: [
          "Clubhouse",
          "Swimming Pool",
          "Gymnasium",
          "24/7 Security",
          "Power Backup",
          "Kids Play Area",
          "Jogging Track",
          "Landscaped Gardens",
        ],
      };

      // 1. Add to client storage & in-memory data
      const updatedList = addCustomProperty(newProperty);
      setProperties([...updatedList]);

      // 2. Sync with backend API if online
      try {
        await fetch(API_ENDPOINTS.PROPERTIES, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newProperty),
        });
      } catch (backendErr) {
        console.log("Backend offline, saved to client storage:", backendErr.message);
      }

      setIsAddModalOpen(false);
      setNewPropertyForm(initialNewPropState);
      showNotification(`Property "${newProperty.name}" added successfully!`);
    } catch (err) {
      alert("Failed to add property: " + err.message);
    }
  };

  // Delete / Remove Property
  const handleDeleteProperty = async (id, name) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to remove property "${name}"?\nThis will remove it from the live website.`
    );
    if (!confirmDelete) return;

    try {
      // 1. Remove from client storage & in-memory data
      const updatedList = deleteCustomProperty(id);
      setProperties([...updatedList]);

      // 2. Sync with backend API if online
      try {
        await fetch(`${API_ENDPOINTS.PROPERTIES}/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (backendErr) {
        console.log("Backend offline, removed from client storage:", backendErr.message);
      }

      showNotification(`Property "${name}" removed.`, "danger");
    } catch (err) {
      alert("Failed to remove property: " + err.message);
    }
  };

  // Super Admin: Reset Inventory to Default Initial Properties
  const handleResetToDefault = () => {
    if (!isSuperAdmin) {
      alert("Super Admin privilege required.");
      return;
    }

    const confirmReset = window.confirm(
      "⚠️ SUPER ADMIN ACTION:\nAre you sure you want to restore default factory properties?\nAll custom properties or price changes will be reset."
    );
    if (!confirmReset) return;

    const resetList = resetPropertiesToDefault();
    setProperties([...resetList]);
    showNotification("Inventory successfully restored to initial default catalogue!");
  };

  const [syncing, setSyncing] = useState(false);

  // Super Admin: Sync all properties to MongoDB Atlas
  const handleSyncToMongoDB = async () => {
    if (!isSuperAdmin) {
      alert("Super Admin privilege required.");
      return;
    }

    setSyncing(true);
    try {
      const currentList = getStoredProperties();
      const res = await fetch(`${API_ENDPOINTS.PROPERTIES}/seed?force=true`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ properties: currentList }),
      });
      const data = await res.json();
      if (data.success) {
        showNotification(`☁️ Successfully synced ${data.count} properties to MongoDB Atlas!`);
      } else {
        alert("Failed to sync: " + (data.message || "Unknown error"));
      }
    } catch (err) {
      alert("Error syncing to MongoDB: " + err.message);
    } finally {
      setSyncing(false);
    }
  };

  // -------------------------------------------------------------
  // ENQUIRIES ACTIONS: DELETE, PURGE, CSV EXPORT
  // -------------------------------------------------------------
  const deleteEnquiry = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this enquiry?");
    if (!confirmDelete) return;

    try {
      await fetch(`${API_ENDPOINTS.ADMIN_ENQUIRIES}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setEnquiries(enquiries.filter((item) => item._id !== id));
      showNotification("Enquiry deleted.");
    } catch {
      setEnquiries(enquiries.filter((item) => item._id !== id));
      showNotification("Enquiry deleted.");
    }
  };

  const purgeAllLeads = async () => {
    if (!isSuperAdmin) return;
    const confirmPurge = window.confirm(
      "⚠️ WARNING (SUPER ADMIN ONLY):\nAre you sure you want to delete ALL inquiries? This action cannot be undone."
    );
    if (!confirmPurge) return;

    try {
      await fetch(API_ENDPOINTS.ADMIN_PURGE, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setEnquiries([]);
      showNotification("All leads have been purged.");
    } catch {
      setEnquiries([]);
      showNotification("All leads have been purged.");
    }
  };

  const exportToCSV = () => {
    if (enquiries.length === 0) {
      alert("No inquiries available to export.");
      return;
    }

    const headers = ["ID", "Name", "Phone", "Email", "Message", "Date"];
    const rows = enquiries.map((e) => [
      `"${e._id}"`,
      `"${e.name || ""}"`,
      `"${e.phone || ""}"`,
      `"${e.email || ""}"`,
      `"${(e.message || "").replace(/"/g, '""')}"`,
      `"${new Date(e.createdAt).toLocaleString("en-IN")}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `oshn_leads_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification("CSV Export downloaded.");
  };

  // Filtered Properties
  const filteredProperties = properties.filter((item) => {
    const matchesSearch =
      (item.name || "").toLowerCase().includes(propertySearch.toLowerCase()) ||
      (item.builder || "").toLowerCase().includes(propertySearch.toLowerCase()) ||
      (item.locality || "").toLowerCase().includes(propertySearch.toLowerCase()) ||
      (item.location || "").toLowerCase().includes(propertySearch.toLowerCase());

    const matchesType = typeFilter === "All" || item.type?.toLowerCase() === typeFilter.toLowerCase();
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Filtered Enquiries
  const filteredEnquiries = enquiries.filter(
    (item) =>
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone?.includes(searchTerm) ||
      item.message?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Stats calculation
  const totalApartments = properties.filter((p) => p.type?.toLowerCase() === "apartment").length;
  const totalVillas = properties.filter((p) => p.type?.toLowerCase() === "villa").length;
  const totalPlots = properties.filter((p) => p.type?.toLowerCase() === "plot").length;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Toast Notification */}
        {notification && (
          <div
            className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-2xl border text-sm font-bold flex items-center gap-2 animate-bounce ${
              notification.type === "danger"
                ? "bg-rose-950/90 border-rose-500/60 text-rose-200"
                : "bg-emerald-950/90 border-emerald-500/60 text-emerald-200"
            }`}
          >
            <span>{notification.type === "danger" ? "🗑️" : "✅"}</span>
            <span>{notification.msg}</span>
          </div>
        )}

        {/* Top Header Bar */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Link to="/" title="View Public Website">
              <img src={logo} alt="OSHN Logo" className="h-10 w-auto hover:opacity-80 transition" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-yellow-400">
                  Admin Dashboard
                </h1>
                {isSuperAdmin ? (
                  <span className="bg-gradient-to-r from-amber-400 to-yellow-300 text-black text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                    👑 Super Admin
                  </span>
                ) : (
                  <span className="bg-yellow-400/20 text-yellow-400 border border-yellow-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    🛡️ City Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Real Estate Inventory &amp; Price Control Management Suite
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block bg-slate-900 border border-slate-800 text-xs px-3 py-1.5 rounded-xl text-gray-300">
              👤 {adminUser?.email || "admin@oshnblr.com"}
            </span>
            <Link
              to="/"
              className="bg-slate-900 hover:bg-slate-800 text-gray-300 px-3.5 py-2 rounded-xl text-xs font-bold transition border border-slate-800"
            >
              Public Site ↗
            </Link>
            <button
              onClick={handleLogout}
              className="bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow cursor-pointer active:scale-95"
            >
              Log Out ⎋
            </button>
          </div>
        </div>

        {/* Tab Navigation Navigation */}
        <div className="flex items-center gap-2 mb-6 border-b border-slate-800/80 pb-3 overflow-x-auto">
          <button
            onClick={() => setActiveTab("properties")}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "properties"
                ? "bg-yellow-400 text-black shadow-lg shadow-yellow-400/10"
                : "bg-slate-900 text-gray-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            <span>🏢</span> Properties &amp; Price Updates
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                activeTab === "properties" ? "bg-black/20 text-black" : "bg-slate-800 text-gray-300"
              }`}
            >
              {properties.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("enquiries")}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "enquiries"
                ? "bg-yellow-400 text-black shadow-lg shadow-yellow-400/10"
                : "bg-slate-900 text-gray-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            <span>📋</span> Client Inquiries &amp; Leads
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                activeTab === "enquiries" ? "bg-black/20 text-black" : "bg-slate-800 text-gray-300"
              }`}
            >
              {enquiries.length}
            </span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab("system")}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === "system"
                  ? "bg-yellow-400 text-black shadow-lg shadow-yellow-400/10"
                  : "bg-slate-900 text-amber-400/80 hover:text-amber-300 hover:bg-slate-800"
              }`}
            >
              <span>👑</span> Super Admin Hub
            </button>
          )}
        </div>

        {/* ======================================================== */}
        {/* TAB 1: PROPERTIES & INVENTORY MANAGEMENT */}
        {/* ======================================================== */}
        {activeTab === "properties" && (
          <div>
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
              <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">
                  Total Listings
                </span>
                <p className="text-2xl sm:text-3xl font-black text-yellow-400 mt-1">
                  {properties.length}
                </p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">
                  🏢 Apartments
                </span>
                <p className="text-2xl sm:text-3xl font-black text-white mt-1">
                  {totalApartments}
                </p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">
                  🏡 Luxury Villas
                </span>
                <p className="text-2xl sm:text-3xl font-black text-white mt-1">
                  {totalVillas}
                </p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">
                  📐 Plotted Enclaves
                </span>
                <p className="text-2xl sm:text-3xl font-black text-white mt-1">
                  {totalPlots}
                </p>
              </div>
            </div>

            {/* Properties Controls & Action Bar */}
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl mb-6 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
                <input
                  type="text"
                  placeholder="🔍 Search by property name, builder, or locality..."
                  value={propertySearch}
                  onChange={(e) => setPropertySearch(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400 flex-1 min-w-[200px]"
                />

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-yellow-400"
                >
                  <option value="All">All Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa</option>
                  <option value="Plot">Plot</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-yellow-400"
                >
                  <option value="All">All Statuses</option>
                  <option value="Ready to Move">Ready to Move</option>
                  <option value="Under Construction">Under Construction</option>
                  <option value="New Launch">New Launch</option>
                  <option value="Ready for Registration">Ready for Registration</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold px-4 py-2 rounded-xl text-xs sm:text-sm transition flex items-center gap-1.5 shadow-md cursor-pointer active:scale-95"
                >
                  <span>➕</span> Add New Property
                </button>

                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={handleResetToDefault}
                    className="bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold px-3 py-2 rounded-xl text-xs transition border border-amber-400/20"
                    title="Super Admin: Restore default initial properties catalogue"
                  >
                    🔄 Factory Reset
                  </button>
                )}
              </div>
            </div>

            {/* Properties Listings Grid */}
            {filteredProperties.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/50 rounded-3xl border border-slate-800 text-gray-400">
                <p className="text-lg font-bold text-white mb-1">No properties match your filter</p>
                <p className="text-xs mb-4">Try clearing your search keyword or type filter.</p>
                <button
                  onClick={() => {
                    setPropertySearch("");
                    setTypeFilter("All");
                    setStatusFilter("All");
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-yellow-400 px-4 py-1.5 rounded-xl text-xs font-bold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProperties.map((prop) => (
                  <div
                    key={prop.id}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden hover:border-yellow-400/40 transition flex flex-col justify-between group shadow-lg"
                  >
                    <div>
                      {/* Property Thumbnail & Status Badge */}
                      <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                        <img
                          src={prop.image || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800"}
                          alt={prop.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          onError={(e) => {
                            e.target.src =
                              "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800";
                          }}
                        />
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span className="bg-yellow-400 text-black text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow">
                            {prop.type || "Apartment"}
                          </span>
                          <span className="bg-slate-950/80 backdrop-blur-md text-gray-200 border border-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                            {prop.status}
                          </span>
                        </div>

                        {prop.isFeatured && (
                          <span className="absolute top-2.5 right-2.5 bg-amber-500 text-black text-[10px] font-black px-2 py-0.5 rounded-md shadow">
                            ⭐ FEATURED
                          </span>
                        )}
                      </div>

                      {/* Details Box */}
                      <div className="p-4">
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <h2 className="text-base font-extrabold text-white group-hover:text-yellow-400 transition line-clamp-1">
                            {prop.name}
                          </h2>
                        </div>

                        <p className="text-xs text-gray-400 flex items-center gap-1 mb-3">
                          <span>📍</span>
                          <span>{prop.locality || prop.location || "Bengaluru"}</span>
                          <span className="text-gray-600">•</span>
                          <span className="text-yellow-400/90 font-medium">{prop.builder}</span>
                        </p>

                        {/* Price & Rate Block */}
                        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 mb-3">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                              Listing Price
                            </span>
                            <span className="text-[11px] text-gray-400 font-mono">
                              {prop.pricePerSqft || "Rate on request"}
                            </span>
                          </div>
                          <p className="text-lg font-black text-yellow-400 mt-0.5">
                            {prop.price}
                          </p>
                        </div>

                        {/* Unit & Specs */}
                        <div className="flex items-center justify-between text-xs text-gray-300 px-1 py-1">
                          <span>🛏️ {prop.bhk || "2, 3 BHK"}</span>
                          <span>📐 {prop.sqft || "1200+ sq.ft"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions: Price Update & Remove */}
                    <div className="p-4 pt-0 border-t border-slate-800/80 mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenPriceModal(prop)}
                        className="flex-1 bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold py-2 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow cursor-pointer active:scale-95"
                      >
                        <span>⚡</span> Update Price &amp; Info
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteProperty(prop.id, prop.name)}
                        className="bg-rose-500/10 hover:bg-rose-600 hover:text-white text-rose-400 border border-rose-500/30 font-bold py-2 px-3 rounded-xl text-xs transition cursor-pointer"
                        title="Remove property listing"
                      >
                        🗑️ Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: CLIENT ENQUIRIES & LEADS */}
        {/* ======================================================== */}
        {activeTab === "enquiries" && (
          <div>
            {/* Super Admin Special Master Controls */}
            {isSuperAdmin && (
              <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-slate-900 border border-amber-400/30 shadow-xl flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-extrabold text-yellow-400 uppercase tracking-widest flex items-center gap-1.5">
                    <span>👑</span> Super Admin Lead Actions
                  </span>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Export customer inquiries directly to CSV or clear test inquiries.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={exportToCSV}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-3 py-1.5 rounded-xl text-xs transition flex items-center gap-1 shadow"
                  >
                    <span>📥</span> Export CSV (Excel)
                  </button>
                  <button
                    type="button"
                    onClick={purgeAllLeads}
                    className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-3 py-1.5 rounded-xl text-xs transition flex items-center gap-1 shadow"
                  >
                    <span>🗑️</span> Purge Leads
                  </button>
                </div>
              </div>
            )}

            {/* Search Bar */}
            <div className="mb-6 flex gap-3">
              <input
                type="text"
                placeholder="🔍 Search inquiries by name, email, phone or message..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400 transition"
              />
              <button
                onClick={fetchEnquiries}
                className="bg-slate-900 hover:bg-slate-800 text-yellow-400 px-5 rounded-2xl text-xs font-bold border border-slate-800 flex items-center gap-1.5 shrink-0"
              >
                🔄 Refresh
              </button>
            </div>

            {/* Inquiries List */}
            {loading ? (
              <div className="text-center py-16 text-gray-400 text-sm">
                <span className="inline-block animate-spin text-2xl mb-2">⏳</span>
                <p>Loading inquiries...</p>
              </div>
            ) : filteredEnquiries.length === 0 ? (
              <div className="text-center py-16 bg-slate-900/50 rounded-3xl border border-slate-800 text-gray-400">
                <p className="text-lg font-bold text-white mb-1">No inquiries found</p>
                <p className="text-xs">No client requests match your search criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEnquiries.map((enquiry) => (
                  <div
                    key={enquiry._id}
                    className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-3">
                        <div>
                          <h2 className="text-base font-bold text-white">{enquiry.name}</h2>
                          <span className="text-[11px] text-gray-400">
                            {new Date(enquiry.createdAt).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <button
                          onClick={() => deleteEnquiry(enquiry._id)}
                          className="text-xs text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 px-2.5 py-1 rounded-lg border border-rose-500/30 transition cursor-pointer"
                          title="Delete inquiry"
                        >
                          🗑️ Delete
                        </button>
                      </div>

                      <div className="space-y-1.5 text-xs text-gray-300 mb-4">
                        <p className="flex items-center gap-2">
                          <span className="text-gray-500">📞 Phone:</span>
                          <a
                            href={`tel:${enquiry.phone}`}
                            className="text-yellow-400 hover:underline font-mono"
                          >
                            {enquiry.phone}
                          </a>
                        </p>
                        <p className="flex items-center gap-2">
                          <span className="text-gray-500">✉️ Email:</span>
                          <a
                            href={`mailto:${enquiry.email}`}
                            className="text-gray-300 hover:underline"
                          >
                            {enquiry.email}
                          </a>
                        </p>
                      </div>

                      <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 text-xs text-gray-300 italic leading-relaxed">
                        "{enquiry.message}"
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                      <a
                        href={`https://wa.me/${enquiry.phone?.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                      >
                        💬 WhatsApp Client
                      </a>
                      <a
                        href={`tel:${enquiry.phone}`}
                        className="text-yellow-400 hover:text-yellow-300 font-bold"
                      >
                        Direct Call ↗
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: SUPER ADMIN HUB */}
        {/* ======================================================== */}
        {activeTab === "system" && isSuperAdmin && (
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-slate-900 border border-amber-400/30 shadow-2xl">
              <h2 className="text-lg font-black text-yellow-400 mb-2 flex items-center gap-2">
                <span>👑</span> Super Admin System Control &amp; Maintenance
              </h2>
              <p className="text-xs text-gray-300 mb-6">
                Master administrator privileges enable full inventory backup, lead synchronization, and server diagnostics.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <span className="text-xs text-gray-400">Total Active Properties</span>
                  <p className="text-2xl font-black text-yellow-400 mt-1">{properties.length}</p>
                  <button
                    onClick={handleResetToDefault}
                    className="mt-3 w-full bg-slate-800 hover:bg-slate-700 text-amber-300 py-1.5 rounded-xl text-xs font-bold transition border border-amber-400/20"
                  >
                    Restore Default Catalogue
                  </button>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <span className="text-xs text-gray-400">Lead Inquiries In Storage</span>
                  <p className="text-2xl font-black text-white mt-1">{enquiries.length}</p>
                  <button
                    onClick={exportToCSV}
                    className="mt-3 w-full bg-emerald-600/80 hover:bg-emerald-600 text-white py-1.5 rounded-xl text-xs font-bold transition"
                  >
                    Download Lead CSV
                  </button>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <span className="text-xs text-gray-400">Database &amp; Engine</span>
                  <p className="text-2xl font-black text-emerald-400 mt-1">
                    {systemStats?.dbStatus || "Live Sync"}
                  </p>
                  <button
                    onClick={handleSyncToMongoDB}
                    disabled={syncing}
                    className="mt-3 w-full bg-yellow-400 hover:bg-yellow-300 text-black py-1.5 rounded-xl text-xs font-black transition shadow cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    {syncing ? "⏳ Syncing..." : "☁️ Sync to Cloud DB"}
                  </button>
                  <div className="mt-2 text-[10px] text-gray-500">
                    RAM: <span className="text-white">{systemStats?.memoryUsageMb || 48} MB</span> | Uptime:{" "}
                    <span className="text-white">{systemStats?.serverUptime || "Active"}</span>
                  </div>
                </div>
              </div>

              {/* Admin Accounts Reference */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <span>🔐</span> Configured Administrative Accounts
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-900 p-3 rounded-xl border border-amber-400/20">
                    <span className="text-amber-400 font-bold block mb-1">👑 Super Admin</span>
                    <p className="text-gray-300 font-mono">superadmin@syntrixad.com</p>
                    <p className="text-gray-500 mt-1">Full master permissions, export &amp; database reset.</p>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-xl border border-yellow-400/20">
                    <span className="text-yellow-400 font-bold block mb-1">🛡️ City Admin</span>
                    <p className="text-gray-300 font-mono">admin@oshnblr.com</p>
                    <p className="text-gray-500 mt-1">Property updates, price edits, inquiry replies.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Syntrixad Branding Footer */}
        <div className="mt-12 pt-6 border-t border-slate-900 text-center text-xs text-gray-500">
          Designed &amp; Developed By <span className="text-yellow-400 font-bold">Syntrixad</span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: QUICK UPDATE PRICE & DETAILS */}
      {/* ======================================================== */}
      {isEditPriceModalOpen && selectedProperty && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
            <div className="flex justify-between items-start mb-5 pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded">
                  Price &amp; Inventory Editor
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white mt-1">
                  {selectedProperty.name}
                </h3>
                <p className="text-xs text-gray-400">{selectedProperty.locality}, Bangalore</p>
              </div>
              <button
                onClick={() => setIsEditPriceModalOpen(false)}
                className="text-gray-400 hover:text-white bg-slate-800 hover:bg-slate-700 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePriceUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Display Price Text (e.g. ₹95 Lakhs Onwards)
                </label>
                <input
                  type="text"
                  required
                  value={editPriceForm.price}
                  onChange={(e) =>
                    setEditPriceForm({ ...editPriceForm, price: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-yellow-400 font-bold focus:outline-none focus:border-yellow-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Price Numeric (in ₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={editPriceForm.priceNum}
                    onChange={(e) =>
                      setEditPriceForm({ ...editPriceForm, priceNum: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-yellow-400"
                    placeholder="9500000"
                  />
                  <span className="text-[10px] text-gray-500">Used for search &amp; budget filters</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Rate / Sq.ft
                  </label>
                  <input
                    type="text"
                    value={editPriceForm.pricePerSqft}
                    onChange={(e) =>
                      setEditPriceForm({ ...editPriceForm, pricePerSqft: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                    placeholder="₹7,500 / sq.ft"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Status
                  </label>
                  <select
                    value={editPriceForm.status}
                    onChange={(e) =>
                      setEditPriceForm({ ...editPriceForm, status: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  >
                    <option value="Ready to Move">Ready to Move</option>
                    <option value="Under Construction">Under Construction</option>
                    <option value="New Launch">New Launch</option>
                    <option value="Ready for Registration">Ready for Registration</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    BHK Config
                  </label>
                  <input
                    type="text"
                    value={editPriceForm.bhk}
                    onChange={(e) =>
                      setEditPriceForm({ ...editPriceForm, bhk: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                    placeholder="2, 3 BHK"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Built-up Area / Dimensions
                </label>
                <input
                  type="text"
                  value={editPriceForm.sqft}
                  onChange={(e) =>
                    setEditPriceForm({ ...editPriceForm, sqft: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  placeholder="1,200 - 1,800 Sq.ft"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditPriceModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition shadow-lg cursor-pointer active:scale-95"
                >
                  Save Price Updates 💾
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: ADD NEW PROPERTY */}
      {/* ======================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative my-8">
            <div className="flex justify-between items-start mb-5 pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded">
                  Inventory Management
                </span>
                <h3 className="text-xl font-black text-white mt-1">
                  Add New Real Estate Property
                </h3>
                <p className="text-xs text-gray-400">
                  Publish a new apartment, villa, or plotted project to OSHN Bengaluru
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-white bg-slate-800 hover:bg-slate-700 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddNewProperty} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Property / Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Prestige Lavender"
                    value={newPropertyForm.name}
                    onChange={(e) =>
                      setNewPropertyForm({ ...newPropertyForm, name: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Builder / Developer *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Prestige Group, Sobha, Godrej"
                    value={newPropertyForm.builder}
                    onChange={(e) =>
                      setNewPropertyForm({ ...newPropertyForm, builder: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Property Type
                  </label>
                  <select
                    value={newPropertyForm.type}
                    onChange={(e) =>
                      setNewPropertyForm({ ...newPropertyForm, type: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Plot">Plot</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Locality / Area
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Whitefield, Sarjapur"
                    value={newPropertyForm.locality}
                    onChange={(e) =>
                      setNewPropertyForm({ ...newPropertyForm, locality: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Bangalore Zone
                  </label>
                  <select
                    value={newPropertyForm.zone}
                    onChange={(e) =>
                      setNewPropertyForm({ ...newPropertyForm, zone: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  >
                    <option value="East Bangalore">East Bangalore</option>
                    <option value="North Bangalore">North Bangalore</option>
                    <option value="South Bangalore">South Bangalore</option>
                    <option value="West Bangalore">West Bangalore</option>
                    <option value="Central Bangalore">Central Bangalore</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Display Price (e.g. ₹85 Lakhs Onwards) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPropertyForm.price}
                    onChange={(e) =>
                      setNewPropertyForm({ ...newPropertyForm, price: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-yellow-400 font-bold focus:outline-none focus:border-yellow-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Numeric Price (in ₹) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="8500000"
                    value={newPropertyForm.priceNum}
                    onChange={(e) =>
                      setNewPropertyForm({
                        ...newPropertyForm,
                        priceNum: e.target.value,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-yellow-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Rate per Sq.ft
                  </label>
                  <input
                    type="text"
                    placeholder="₹6,800 / sq.ft"
                    value={newPropertyForm.pricePerSqft}
                    onChange={(e) =>
                      setNewPropertyForm({
                        ...newPropertyForm,
                        pricePerSqft: e.target.value,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    BHK Config
                  </label>
                  <input
                    type="text"
                    placeholder="2, 3 BHK"
                    value={newPropertyForm.bhk}
                    onChange={(e) =>
                      setNewPropertyForm({ ...newPropertyForm, bhk: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Sq.ft / Dimensions
                  </label>
                  <input
                    type="text"
                    placeholder="1,200 - 1,800 Sq.ft"
                    value={newPropertyForm.sqft}
                    onChange={(e) =>
                      setNewPropertyForm({ ...newPropertyForm, sqft: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1">
                    Construction Status
                  </label>
                  <select
                    value={newPropertyForm.status}
                    onChange={(e) =>
                      setNewPropertyForm({ ...newPropertyForm, status: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-yellow-400"
                  >
                    <option value="Ready to Move">Ready to Move</option>
                    <option value="Under Construction">Under Construction</option>
                    <option value="New Launch">New Launch</option>
                    <option value="Ready for Registration">Ready for Registration</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Property Image URL (Unsplash or CDN link)
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={newPropertyForm.image}
                  onChange={(e) =>
                    setNewPropertyForm({ ...newPropertyForm, image: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-yellow-400"
                />
              </div>

              {/* Badges / Checkboxes */}
              <div className="flex flex-wrap gap-5 pt-2">
                <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newPropertyForm.isFeatured}
                    onChange={(e) =>
                      setNewPropertyForm({
                        ...newPropertyForm,
                        isFeatured: e.target.checked,
                      })
                    }
                    className="rounded accent-yellow-400"
                  />
                  <span>⭐ Mark as Featured</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newPropertyForm.isNewLaunch}
                    onChange={(e) =>
                      setNewPropertyForm({
                        ...newPropertyForm,
                        isNewLaunch: e.target.checked,
                      })
                    }
                    className="rounded accent-yellow-400"
                  />
                  <span>🚀 Mark as New Launch</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newPropertyForm.isLuxury}
                    onChange={(e) =>
                      setNewPropertyForm({
                        ...newPropertyForm,
                        isLuxury: e.target.checked,
                      })
                    }
                    className="rounded accent-yellow-400"
                  />
                  <span>💎 Mark as Ultra Luxury</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-yellow-400 hover:bg-yellow-300 text-black font-extrabold px-6 py-2.5 rounded-xl text-xs sm:text-sm transition shadow-lg cursor-pointer active:scale-95"
                >
                  Publish Property Listing 🚀
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
