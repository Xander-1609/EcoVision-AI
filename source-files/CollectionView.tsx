import React, { useState, useEffect, useRef } from "react";
import { MapPin, Phone, Clock, Search, Filter, Compass, AlertCircle, RefreshCw, Layers, Zap, Info, Check, Sparkles, Trash2 } from "lucide-react";
import { CollectionPoint } from "../../app/types";
import { DEFAULT_COLLECTION_POINTS, DEFAULT_MATERIALS } from "../../data/mockData";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

interface CollectionViewProps {
  selectedCollectorId: string | null;
  setSelectedCollectorId: (id: string | null) => void;
  collectorFilterCategory: string;
  setCollectorFilterCategory: (category: string) => void;
}

// Leaflet Default Icon hotfix
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function CollectionView({
  selectedCollectorId,
  setSelectedCollectorId,
  collectorFilterCategory,
  setCollectorFilterCategory
}: CollectionViewProps) {
  
  const [collectors, setCollectors] = useState<CollectionPoint[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArea, setSelectedArea] = useState<string>("all"); // all, hn, hcm, dn, ct, hp
  const [loading, setLoading] = useState(true);
  const [clusterCount, setClusterCount] = useState(0);

  // Simulated Basket quantities states
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [handoverSuccess, setHandoverSuccess] = useState<string | null>(null);

  const loadQuantities = () => {
    const stored = localStorage.getItem("ecovision_simulated_quantities");
    if (stored) {
      try {
        setQuantities(JSON.parse(stored));
      } catch (e) {
        console.error("Error parsing simulated quantities:", e);
      }
    } else {
      setQuantities({});
    }
  };

  useEffect(() => {
    loadQuantities();
    window.addEventListener("ecovision_quantities_update", loadQuantities);
    window.addEventListener("storage", loadQuantities);
    return () => {
      window.removeEventListener("ecovision_quantities_update", loadQuantities);
      window.removeEventListener("storage", loadQuantities);
    };
  }, []);

  // Helper to check if a material's category is accepted by this collector
  const getAcceptedQuantitiesForCollector = (cp: CollectionPoint) => {
    const list: { id: string; nameVi: string; weightG: number; category: string; co2Saved: number; waterSaved: number; energySaved: number; landfillAvoided: number }[] = [];
    let totalWeightG = 0;
    let totalCo2 = 0;
    let totalWater = 0;
    let totalEnergy = 0;
    let totalLandfill = 0;

    DEFAULT_MATERIALS.forEach(m => {
      const weightG = quantities[m.id] || 0;
      if (weightG > 0 && cp.acceptedMaterials.includes(m.category)) {
        const weightKg = weightG / 1000;
        const co2 = weightKg * m.environmentalImpact.co2SavedPerKg;
        const water = weightKg * m.environmentalImpact.waterSavedPerKg;
        const energy = weightKg * m.environmentalImpact.energySavedPerKg;
        const landfill = weightKg * m.environmentalImpact.landfillAvoidedPerKg;

        list.push({
          id: m.id,
          nameVi: m.nameVi.split(" (")[0],
          weightG,
          category: m.category,
          co2Saved: co2,
          waterSaved: water,
          energySaved: energy,
          landfillAvoided: landfill
        });
        totalWeightG += weightG;
        totalCo2 += co2;
        totalWater += water;
        totalEnergy += energy;
        totalLandfill += landfill;
      }
    });

    return {
      items: list,
      totalWeightKg: parseFloat((totalWeightG / 1000).toFixed(2)),
      totalCo2: parseFloat(totalCo2.toFixed(2)),
      totalWater: parseFloat(totalWater.toFixed(1)),
      totalEnergy: parseFloat(totalEnergy.toFixed(2)),
      totalLandfill: parseFloat(totalLandfill.toFixed(2)),
    };
  };

  const handleHandover = (cp: CollectionPoint, info: ReturnType<typeof getAcceptedQuantitiesForCollector>) => {
    if (info.totalWeightKg <= 0) return;

    // 1. Save new log to ecovision_sorting_logs
    const storedLogs = localStorage.getItem("ecovision_sorting_logs");
    let logs: any[] = [];
    if (storedLogs) {
      try {
        logs = JSON.parse(storedLogs);
      } catch (e) {
        console.error("Error loading sorting logs:", e);
      }
    }

    const newLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      }),
      weightKg: info.totalWeightKg,
      co2Saved: info.totalCo2,
      waterSaved: info.totalWater,
      energySaved: info.totalEnergy,
      itemsCount: info.items.length,
      collectorName: cp.name // Track the station name!
    };

    const updatedLogs = [newLog, ...logs];
    localStorage.setItem("ecovision_sorting_logs", JSON.stringify(updatedLogs));

    // 2. Clear those processed material quantities in ecovision_simulated_quantities
    const updatedQuantities = { ...quantities };
    info.items.forEach(item => {
      updatedQuantities[item.id] = 0;
    });
    localStorage.setItem("ecovision_simulated_quantities", JSON.stringify(updatedQuantities));
    setQuantities(updatedQuantities);

    // Increment identified/scanned count when handing over for extra gamification progression
    try {
      const currentCount = parseInt(localStorage.getItem("ecovision_identified_count") || "0", 10);
      localStorage.setItem("ecovision_identified_count", (currentCount + Math.ceil(info.totalWeightKg)).toString());
    } catch (e) {
      console.warn(e);
    }

    // 3. Trigger global progress updates and notifications
    window.dispatchEvent(new Event("ecovision_quantities_update"));
    window.dispatchEvent(new Event("ecovision_progress_update"));
    window.dispatchEvent(new Event("storage"));

    // 4. Show a stunning success message
    setHandoverSuccess(`🎉 Bàn giao rác thành công tại ${cp.name}! Đã xử lý ${info.totalWeightKg}kg rác sinh thái, đóng góp giảm thiểu -${info.totalCo2}kg CO₂ và nhận +${Math.round(info.totalWeightKg * 10)} Eco XP!`);
    setTimeout(() => setHandoverSuccess(null), 8000);
  };

  // User GPS Geolocation states
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [nearestCollector, setNearestCollector] = useState<{ collector: CollectionPoint; distance: number } | null>(null);

  const LOCAL_STORAGE_LOC_KEY = "ecovision_user_location";

  // Auto-locate user on load silently without requiring button click
  useEffect(() => {
    try {
      const savedLoc = localStorage.getItem(LOCAL_STORAGE_LOC_KEY);
      if (savedLoc) {
        const parsed = JSON.parse(savedLoc);
        if (parsed && typeof parsed.latitude === "number" && typeof parsed.longitude === "number") {
          setUserLocation({ latitude: parsed.latitude, longitude: parsed.longitude });
        }
      }
    } catch (e) {}

    // Auto-request browser GPS silently
    if (navigator.geolocation) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const loc = { latitude, longitude };
          setUserLocation(loc);
          setLocating(false);

          try {
            localStorage.setItem(LOCAL_STORAGE_LOC_KEY, JSON.stringify({
              latitude,
              longitude,
              name: `GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`
            }));
          } catch (e) {}
        },
        (error) => {
          console.warn("Auto-geolocation update skipped:", error.message);
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    }
  }, []);

  // Leaflet map refs
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const clusterGroupRef = useRef<L.MarkerClusterGroup | null>(null);
  const markerInstancesRef = useRef<Record<string, L.Marker>>({});
  const userMarkerRef = useRef<L.Marker | null>(null);

  // 1. Fetch collection points from database
  useEffect(() => {
    setLoading(true);
    fetch("/api/collection-points")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCollectors(data);
        } else {
          setCollectors(DEFAULT_COLLECTION_POINTS);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching collection points:", err);
        setCollectors(DEFAULT_COLLECTION_POINTS);
        setLoading(false);
      });
  }, []);

  // Distance calculator helper using Haversine formula
  const getDistanceInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Triggers browser GPS geolocation request
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      const event = new CustomEvent("ecovision_show_toast", {
        detail: { text: "Trình duyệt của bạn không hỗ trợ định vị vị trí GPS. 📍", type: "error" }
      });
      window.dispatchEvent(event);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        setLocating(false);

        try {
          localStorage.setItem(LOCAL_STORAGE_LOC_KEY, JSON.stringify({
            latitude,
            longitude,
            name: `GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`
          }));
        } catch (e) {}

        // Fly smoothly to user location
        const map = mapInstanceRef.current;
        if (map) {
          map.flyTo([latitude, longitude], 14, { duration: 1.5 });
        }
      },
      (error) => {
        console.warn("Geolocation permission error/timeout:", error);
        setLocating(false);
        const event = new CustomEvent("ecovision_show_toast", {
          detail: { text: "Không thể truy cập vị trí hiện tại. Vui lòng cho phép quyền truy cập GPS của trình duyệt. 📍", type: "error" }
        });
        window.dispatchEvent(event);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Find closest collector when user location is detected
  useEffect(() => {
    if (!userLocation || collectors.length === 0) {
      setNearestCollector(null);
      return;
    }

    let minDistance = Infinity;
    let closest: CollectionPoint | null = null;

    collectors.forEach(c => {
      const dist = getDistanceInKm(userLocation.latitude, userLocation.longitude, c.latitude, c.longitude);
      if (dist < minDistance) {
        minDistance = dist;
        closest = c;
      }
    });

    if (closest) {
      setNearestCollector({
        collector: closest,
        distance: parseFloat(minDistance.toFixed(2))
      });
    }
  }, [userLocation, collectors]);

  // Sync user location marker on the Leaflet map canvas
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !userLocation) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.latitude, userLocation.longitude]);
    } else {
      const userIcon = L.divIcon({
        html: `
          <div class="relative flex items-center justify-center">
            <span class="animate-ping absolute inline-flex h-7 w-7 rounded-full bg-blue-400 opacity-75"></span>
            <div class="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 ring-4 ring-white text-white flex items-center justify-center shadow-xl text-xs font-bold transform transition-transform scale-105">
              👤
            </div>
          </div>
        `,
        className: "custom-user-location-marker",
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const newUserMarker = L.marker([userLocation.latitude, userLocation.longitude], { icon: userIcon })
        .bindPopup(`
          <div style="font-family: system-ui, sans-serif; padding: 4px; text-align: center;">
            <strong style="color: #1e3a8a;">📍 Vị trí hiện tại của bạn</strong>
            <p style="font-size: 10px; color: #64748b; margin: 4px 0 0 0;">Đang định vị qua tín hiệu GPS</p>
          </div>
        `)
        .addTo(map);

      userMarkerRef.current = newUserMarker;
    }
  }, [userLocation]);

  // Filter collectors based on search, region, and category, then sort by distance if user location is available
  const filteredCollectors = collectors
    .filter(cp => {
      // A. Filter by Category
      const matchesCategory = collectorFilterCategory === "" || cp.acceptedMaterials.includes(collectorFilterCategory);

      // B. Filter by search query (name or address)
      const normalizedQuery = searchQuery.toLowerCase().normalize("NFC");
      const normalizedName = cp.name.toLowerCase().normalize("NFC");
      const normalizedAddress = cp.address.toLowerCase().normalize("NFC");
      const matchesQuery = searchQuery === "" || normalizedName.includes(normalizedQuery) || normalizedAddress.includes(normalizedQuery);

      // C. Filter by Area Region
      let matchesArea = true;
      if (selectedArea === "hn") matchesArea = cp.address.includes("Hà Nội");
      else if (selectedArea === "hcm") matchesArea = cp.address.includes("TP. Hồ Chí Minh") || cp.address.includes("Quận 1") || cp.address.includes("Thủ Đức") || cp.address.includes("Quận 3") || cp.address.includes("Bình Thạnh");
      else if (selectedArea === "dn") matchesArea = cp.address.includes("Đà Nẵng");
      else if (selectedArea === "ct") matchesArea = cp.address.includes("Cần Thơ");
      else if (selectedArea === "hp") matchesArea = cp.address.includes("Hải Phòng");

      return matchesCategory && matchesQuery && matchesArea;
    })
    .sort((a, b) => {
      if (!userLocation) return 0;
      const distA = getDistanceInKm(userLocation.latitude, userLocation.longitude, a.latitude, a.longitude);
      const distB = getDistanceInKm(userLocation.latitude, userLocation.longitude, b.latitude, b.longitude);
      return distA - distB; // Closest first!
    });

  // Helper to create custom marker icon per collection point type
  const createMarkerIcon = (cp: CollectionPoint) => {
    const isBatteryOnly = cp.acceptedMaterials.includes("Battery") && cp.acceptedMaterials.length <= 2;
    const isEWaste = cp.acceptedMaterials.includes("E-Waste");

    let badgeGradient = "from-emerald-500 to-teal-600 ring-emerald-300";
    let iconEmoji = "♻️";

    if (isBatteryOnly) {
      badgeGradient = "from-amber-500 to-red-500 ring-amber-300";
      iconEmoji = "🔋";
    } else if (isEWaste) {
      badgeGradient = "from-blue-600 to-indigo-700 ring-blue-300";
      iconEmoji = "💻";
    }

    return L.divIcon({
      html: `
        <div class="relative group cursor-pointer">
          <div class="w-9 h-9 rounded-2xl bg-gradient-to-tr ${badgeGradient} ring-2 text-white flex items-center justify-center shadow-lg text-sm font-bold transition-all duration-200 transform group-hover:scale-110">
            ${iconEmoji}
          </div>
          <div class="w-2.5 h-2.5 bg-slate-800 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2"></div>
        </div>
      `,
      className: "custom-leaflet-marker-pin",
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -34]
    });
  };

  // 2. Initialize Leaflet Map and Marker Cluster Group
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Create Leaflet map instance
    const mapInstance = L.map(mapContainerRef.current, {
      zoomControl: false,
      scrollWheelZoom: true,
    }).setView([16.0712, 108.2198], 6); // Default view overlooking Vietnam

    // Add zoom control at topright to prevent overlapping with top-left floating status badge
    L.control.zoom({
      position: "topright"
    }).addTo(mapInstance);

    // Add super high-speed, reliable tile layer (CartoDB Light without watermark/api key restriction)
    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      subdomains: 'abcd',
      maxZoom: 20,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(mapInstance);

    // Setup ResizeObserver on map container to guarantee tiles and coordinates render flawlessly on tab/screen changes
    let resizeObserver: ResizeObserver | null = null;
    if (window.ResizeObserver && mapContainerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    // Trigger map size recalculation multiple times to fix tab container hidden size issues
    setTimeout(() => {
      mapInstance.invalidateSize();
    }, 50);
    setTimeout(() => {
      mapInstance.invalidateSize();
    }, 200);
    setTimeout(() => {
      mapInstance.invalidateSize();
    }, 500);

    // Initialize Leaflet MarkerCluster Group with custom styling
    const clusterGroup = L.markerClusterGroup({
      maxClusterRadius: 55,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        let bgStyle = "bg-gradient-to-br from-emerald-500 to-teal-600 ring-4 ring-emerald-200/90 shadow-emerald-500/30";
        let sizePx = 44;

        if (count >= 10) {
          bgStyle = "bg-gradient-to-br from-teal-700 to-emerald-900 ring-4 ring-teal-300/90 shadow-teal-600/40";
          sizePx = 52;
        } else if (count >= 5) {
          bgStyle = "bg-gradient-to-br from-emerald-600 to-teal-700 ring-4 ring-emerald-300/90 shadow-emerald-600/30";
          sizePx = 48;
        }

        return L.divIcon({
          html: `
            <div class="w-full h-full rounded-full ${bgStyle} text-white flex flex-col items-center justify-center font-extrabold shadow-xl transition-transform transform hover:scale-110 cursor-pointer">
              <span class="text-xs leading-none font-black">${count}</span>
              <span class="text-[8px] tracking-wider uppercase font-bold opacity-90 leading-tight">trạm</span>
            </div>
          `,
          className: "custom-marker-cluster-badge",
          iconSize: L.point(sizePx, sizePx, true),
        });
      }
    });

    mapInstance.addLayer(clusterGroup);

    mapInstanceRef.current = mapInstance;
    clusterGroupRef.current = clusterGroup;

    // Cleanup map on unmount
    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 3. Update Cluster Group Markers when filtered list changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const clusterGroup = clusterGroupRef.current;

    if (!map || !clusterGroup) return;

    // Invalidate size to ensure container width and height calculations are accurate
    map.invalidateSize();

    // Clear existing markers from cluster group
    clusterGroup.clearLayers();
    markerInstancesRef.current = {};

    if (filteredCollectors.length === 0) {
      setClusterCount(0);
      return;
    }

    // Add markers to Cluster Group
    filteredCollectors.forEach(cp => {
      const customIcon = createMarkerIcon(cp);
      const mapsUrl = userLocation 
        ? `https://www.google.com/maps/dir/?api=1&origin=${userLocation.latitude},${userLocation.longitude}&destination=${cp.latitude},${cp.longitude}`
        : `https://www.google.com/maps/dir/?api=1&destination=${cp.latitude},${cp.longitude}`;

      const marker = L.marker([cp.latitude, cp.longitude], { icon: customIcon })
        .bindPopup(`
          <div style="font-family: system-ui, sans-serif; padding: 4px; max-width: 240px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
              <span style="font-size: 16px;">📍</span>
              <strong style="font-size: 13px; color: #0f172a; font-weight: 800; line-height: 1.3;">${cp.name}</strong>
            </div>
            <p style="font-size: 11px; color: #475569; margin: 0 0 6px 0; line-height: 1.4;">${cp.address}</p>
            <div style="font-size: 10px; color: #059669; font-weight: 700; background: #ecfdf5; padding: 4px 8px; border-radius: 8px; margin-bottom: 8px; display: inline-block;">
              ⏰ ${cp.openingHours || "Mở cửa hàng ngày"}
            </div>
            <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="display: block; text-align: center; background: #059669; color: #ffffff; text-decoration: none; font-size: 11px; font-weight: 700; padding: 6px 12px; border-radius: 8px; transition: background 0.2s;">
              🗺️ Chỉ đường trên Google Maps
            </a>
          </div>
        `)
        .on("click", () => {
          setSelectedCollectorId(cp.id);
        });

      clusterGroup.addLayer(marker);
      markerInstancesRef.current[cp.id] = marker;
    });

    // Count clusters or visible groups
    setTimeout(() => {
      if (clusterGroupRef.current) {
        // Count total layers inside cluster
        setClusterCount(filteredCollectors.length);
      }
    }, 100);

    // Auto-fit map bounds to encompass all visible clustered points
    try {
      const bounds = clusterGroup.getBounds();
      if (bounds.isValid()) {
        if (filteredCollectors.length === 1) {
          map.setView([filteredCollectors[0].latitude, filteredCollectors[0].longitude], 15);
        } else {
          map.fitBounds(bounds, { padding: [45, 45] });
        }
      }
    } catch (e) {
      console.error("Cluster bounds error:", e);
    }

  }, [filteredCollectors, setSelectedCollectorId]);

  // 4. Handle smooth fly-to when user selects a point from the sidebar
  useEffect(() => {
    const map = mapInstanceRef.current;
    const clusterGroup = clusterGroupRef.current;
    const markers = markerInstancesRef.current;

    if (!map || !clusterGroup || !selectedCollectorId) return;

    const targetCollector = collectors.find(c => c.id === selectedCollectorId);
    if (targetCollector) {
      const targetMarker = markers[selectedCollectorId];
      
      if (targetMarker) {
        // Uncluster target marker if collapsed inside a cluster group
        clusterGroup.zoomToShowLayer(targetMarker, () => {
          map.flyTo([targetCollector.latitude, targetCollector.longitude], 16, {
            duration: 1.2,
            easeLinearity: 0.25
          });
          targetMarker.openPopup();
        });
      } else {
        map.flyTo([targetCollector.latitude, targetCollector.longitude], 16, {
          duration: 1.2,
          easeLinearity: 0.25
        });
      }
    }
  }, [selectedCollectorId, collectors]);

  // Direct route to Google Maps directions
  const handleGetDirections = (cp: CollectionPoint) => {
    const originParam = userLocation ? `&origin=${userLocation.latitude},${userLocation.longitude}` : "";
    const url = `https://www.google.com/maps/dir/?api=1${originParam}&destination=${cp.latitude},${cp.longitude}`;
    window.open(url, "_blank");
  };

  const getCategoryText = (cat: string) => {
    const labels: Record<string, string> = {
      Battery: "🔋 Pin cũ",
      "E-Waste": "💻 Rác điện tử",
      Plastic: "🥤 Chai nhựa",
      "Paper/Cardboard": "📦 Giấy bìa",
      Metal: "🥫 Kim loại",
      Glass: "🍾 Thủy tinh",
      Textile: "👕 Sợi vải"
    };
    return labels[cat] || cat;
  };

  return (
    <div className="space-y-6 py-4" id="collection-view-container">
      
      {/* 1. Header Title & Subtitle */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center space-x-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-full text-xs font-bold">
          <Layers className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Bản đồ Cụm Điểm Thu Gom Thông Minh (Marker Cluster)</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          Hệ Thống Điểm Thu Gom & Sọt Rác Công Cộng
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
          Tra cứu vị trí trạm thu hồi pin nguy hại, sọt tái chế nhựa và điểm thu gom rác điện tử cộng đồng gần bạn nhất. Bản đồ tự động nhóm cụm (Cluster) giúp dễ dàng theo dõi theo từng khu vực.
        </p>
      </div>



      {nearestCollector && (
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border border-blue-200/60 dark:border-blue-800/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center space-x-3 text-slate-700 dark:text-slate-200 text-xs">
            <span className="text-lg">🗺️</span>
            <div>
              <p className="font-extrabold text-blue-900 dark:text-blue-300">TRẠM THU GOM PHÂN LOẠI RÁC GẦN BẠN NHẤT:</p>
              <p className="font-bold mt-0.5 text-slate-800 dark:text-slate-200">
                {nearestCollector.collector.name} <span className="text-blue-600 dark:text-blue-400">(cách {nearestCollector.distance} km)</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation?.latitude},${userLocation?.longitude}&destination=${nearestCollector.collector.latitude},${nearestCollector.collector.longitude}`;
              window.open(url, "_blank");
            }}
            className="flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md shadow-blue-200 dark:shadow-none transition-all cursor-pointer"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Dẫn đường Google Maps</span>
          </button>
        </div>
      )}

      {/* 2. Interactive Filter Controls Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        
        {/* Search Input */}
        <div className="relative md:col-span-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên trạm hoặc địa chỉ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-xl focus:outline-none focus:border-emerald-500 transition-all"
            id="search-collector-input"
          />
        </div>

        {/* Region Filter */}
        <div className="md:col-span-3 flex items-center space-x-2">
          <MapPin className="h-4 w-4 text-slate-400 flex-shrink-0" />
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="w-full text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-xl py-2 px-3 focus:outline-none focus:border-emerald-500 transition-all cursor-pointer"
            id="filter-area-select"
          >
            <option value="all">🌐 Tất cả thành phố</option>
            <option value="hn">🏙️ Hà Nội</option>
            <option value="hcm">🏙️ TP. Hồ Chí Minh</option>
            <option value="dn">🏙️ Đà Nẵng</option>
            <option value="ct">🏙️ Cần Thơ</option>
            <option value="hp">🏙️ Hải Phòng</option>
          </select>
        </div>

        {/* Material Category Filter */}
        <div className="md:col-span-3 flex items-center space-x-2">
          <Filter className="h-4 w-4 text-slate-400 flex-shrink-0" />
          <select
            value={collectorFilterCategory}
            onChange={(e) => setCollectorFilterCategory(e.target.value)}
            className="w-full text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-xl py-2 px-3 focus:outline-none focus:border-emerald-500 transition-all cursor-pointer"
            id="filter-material-select"
          >
            <option value="">♻️ Tất cả loại rác</option>
            <option value="Battery">🔋 Pin đã qua sử dụng</option>
            <option value="E-Waste">💻 Thiết bị điện tử cũ</option>
            <option value="Plastic">🥤 Nhựa & Chai lọ</option>
            <option value="Paper/Cardboard">📦 Giấy & Bìa các-tông</option>
            <option value="Metal">🥫 Lon & Vỏ kim loại</option>
            <option value="Glass">🍾 Chai lọ thủy tinh</option>
            <option value="Textile">👕 Sợi vải cotton</option>
          </select>
        </div>

        {/* Reset Filter Action */}
        <div className="md:col-span-2 text-right">
          {(searchQuery !== "" || selectedArea !== "all" || collectorFilterCategory !== "") ? (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedArea("all");
                setCollectorFilterCategory("");
                setSelectedCollectorId(null);
              }}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 underline cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          ) : (
            <span className="text-xs text-slate-400 font-medium">Hiển thị: {filteredCollectors.length} điểm</span>
          )}
        </div>
      </div>

      {/* 3. Main GIS Workspace: Sidebar + Leaflet Map with Marker Cluster */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:h-[600px] items-stretch">
        
        {/* Left Panel: Filtered Points List */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-4 shadow-sm flex flex-col h-[400px] lg:h-full overflow-hidden">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800 mb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-emerald-500" />
              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Danh sách trạm ({filteredCollectors.length})
              </span>
            </div>
            <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full">
              Marker Cluster Active
            </span>
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-2 text-slate-400">
              <RefreshCw className="h-6 w-6 text-emerald-500 animate-spin" />
              <span className="text-xs">Đang tải cơ sở dữ liệu GIS trạm thu gom...</span>
            </div>
          ) : filteredCollectors.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-2">
              <AlertCircle className="h-8 w-8 text-amber-500" />
              <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">Không tìm thấy trạm phù hợp</span>
              <p className="text-xs max-w-[200px] text-slate-500">Thử thay đổi từ khóa tìm kiếm hoặc mở rộng khu vực lọc.</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
              {filteredCollectors.map((cp) => {
                const isSelected = selectedCollectorId === cp.id;
                const isBattery = cp.acceptedMaterials.includes("Battery") && cp.acceptedMaterials.length <= 2;
                const distance = userLocation ? getDistanceInKm(userLocation.latitude, userLocation.longitude, cp.latitude, cp.longitude) : null;
                
                return (
                  <div
                    key={cp.id}
                    onClick={() => setSelectedCollectorId(cp.id)}
                    className={`p-4 border-2 rounded-2xl cursor-pointer text-left transition-all ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/30 shadow-md scale-[1.01]"
                        : "border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/50"
                    }`}
                    id={`collector-card-item-${cp.id}`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-snug">
                          {cp.name}
                        </span>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          {isBattery && (
                            <span className="text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-extrabold px-1.5 py-0.5 rounded-md">
                              ⚡ Pin Nguy Hại
                            </span>
                          )}
                          {distance !== null && (
                            <span className="text-[10px] bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                              📍 {distance.toFixed(1)} km
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{cp.address}</span>
                      </span>

                      {/* Material Tags */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {cp.acceptedMaterials.map((mCat) => (
                          <span
                            key={mCat}
                            className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-semibold"
                          >
                            {getCategoryText(mCat)}
                          </span>
                        ))}
                      </div>

                      {/* Expanded View for Selected Card */}
                      {isSelected && (
                        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs space-y-2 text-slate-600 dark:text-slate-300 animate-in slide-in-from-top-1 duration-200">
                          {cp.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>Hotline: {cp.phone}</span>
                            </div>
                          )}
                          {cp.openingHours && (
                            <div className="flex items-center gap-2">
                              <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>{cp.openingHours}</span>
                            </div>
                          )}
                          {cp.description && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 italic bg-slate-100/70 dark:bg-slate-800/70 p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
                              {cp.description}
                            </p>
                          )}

                          {/* Interactive Handover Section */}
                          {(() => {
                            const info = getAcceptedQuantitiesForCollector(cp);
                            return (
                              <div className="mt-3.5 p-3.5 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 space-y-2 text-left">
                                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-extrabold text-[11px] uppercase tracking-wider">
                                  <Sparkles className="h-4 w-4 animate-pulse text-emerald-500" />
                                  <span>Trạm xử lý & Bàn giao rác</span>
                                </div>

                                {info.totalWeightKg > 0 ? (
                                  <div className="space-y-2">
                                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                                      Bạn có <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-xs">{info.totalWeightKg} kg</span> rác sinh thái tương thích tại trạm này:
                                    </p>
                                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-1.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
                                      {info.items.map((item) => (
                                        <span key={item.id} className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                                          📦 {item.nameVi}: {item.weightG >= 1000 ? `${(item.weightG / 1000).toFixed(2)} kg` : `${item.weightG}g`}
                                        </span>
                                      ))}
                                    </div>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleHandover(cp, info);
                                      }}
                                      className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold py-2.5 rounded-xl text-xs shadow-md shadow-emerald-500/10 transition-all cursor-pointer active:scale-95"
                                    >
                                      <Check className="h-4 w-4" />
                                      <span>Bàn giao & Tái chế rác thải (-{info.totalCo2} kg CO₂)</span>
                                    </button>
                                  </div>
                                ) : (
                                  <div className="space-y-1 text-slate-500 text-[11px]">
                                    <p>Giỏ rác sinh thái hiện tại trống hoặc không có vật liệu tương thích để bàn giao tại trạm này.</p>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">💡 Mẹo: Sử dụng tính năng quét AI vật liệu rác để tự động tích lũy rác vào giỏ trước khi đi xử lý!</p>
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* Handover Success Alert */}
                          {handoverSuccess && (
                            <div className="p-3 bg-emerald-500 text-white text-[11px] font-bold rounded-xl flex items-start gap-2 animate-in fade-in zoom-in duration-200 mt-2 shadow-md">
                              <Check className="h-4 w-4 flex-shrink-0 mt-0.5" />
                              <span>{handoverSuccess}</span>
                            </div>
                          )}
                          
                          {/* Navigation Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleGetDirections(cp);
                            }}
                            className="w-full flex items-center justify-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-sm transition-all mt-2 cursor-pointer"
                          >
                            <Compass className="h-4 w-4" />
                            <span>Chỉ đường trên Google Maps</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Panel: Leaflet Map Container with Marker Cluster Layer */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden h-[450px] lg:h-full shadow-sm relative">
          
          {/* Map canvas */}
          <div ref={mapContainerRef} className="w-full h-full z-10" id="leaflet-map-canvas" />

          {/* Top Floating Info Badge */}
          <div className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-700 px-3.5 py-2 rounded-2xl z-[400] text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center space-x-2 shadow-md">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span>Hiển thị {filteredCollectors.length} điểm ({clusterCount} cụm Marker Cluster)</span>
          </div>

          {/* Bottom Map Legend */}
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 p-2.5 rounded-2xl z-[400] text-[11px] font-semibold text-slate-600 dark:text-slate-300 shadow-md flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-1">
              <span className="text-sm">♻️</span>
              <span>Trạm tái chế</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-sm">🔋</span>
              <span>Thu hồi Pin nguy hại</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-sm">💻</span>
              <span>Rác điện tử</span>
            </div>
            <div className="flex items-center space-x-1 text-slate-400 border-l border-slate-200 dark:border-slate-700 pl-2">
              <Info className="h-3.5 w-3.5 text-emerald-500" />
              <span>Nhấp vào vòng tròn số để mở rộng cụm</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
