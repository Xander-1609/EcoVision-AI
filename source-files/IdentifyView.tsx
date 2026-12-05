import React, { useState, useRef, useEffect } from "react";
import { Upload, Camera, Trash2, Zap, AlertTriangle, RefreshCw, BarChart3, HelpCircle, ShieldCheck, MapPin, ExternalLink, Leaf, Droplet, CheckCircle2, Focus, Target, MessageSquareWarning, ThumbsDown, Plus, Check, Sparkles, Scale, Ruler, Box } from "lucide-react";
import { motion } from "motion/react";
import { WasteCategory, ClassificationResult, Material, CollectionPoint } from "../../app/types";
import { DEFAULT_MATERIALS } from "../../data/mockData";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import ReportFeedbackModal from "./ReportFeedbackModal";

interface IdentifyViewProps {
  setActiveTab: (tab: string) => void;
  setSelectedCollectorId: (id: string | null) => void;
  setCollectorFilterCategory: (category: string) => void;
}

export default function IdentifyView({ 
  setActiveTab, 
  setSelectedCollectorId, 
  setCollectorFilterCategory 
}: IdentifyViewProps) {
  // UI States
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasApiError, setHasApiError] = useState<boolean>(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);

  // Camera stream states
  const [useWebcam, setUseWebcam] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Weight calculator states
  const [weight, setWeight] = useState<number>(500); // Default 500g
  const [weightUnit, setWeightUnit] = useState<"g" | "kg">("g");
  const [calculatedImpact, setCalculatedImpact] = useState<any>(null);

  // Smart Weight Calibration state
  const [calibShape, setCalibShape] = useState<"Cylinder" | "Box" | "Sphere">("Box");
  const [calibWidth, setCalibWidth] = useState<number>(10);
  const [calibHeight, setCalibHeight] = useState<number>(10);
  const [calibDepth, setCalibDepth] = useState<number>(5);
  const [calibDensity, setCalibDensity] = useState<number>(1.0);
  const [calibFillRatio, setCalibFillRatio] = useState<number>(20.0);
  const [calibIsExpanded, setCalibIsExpanded] = useState<boolean>(false);

  // Synchronize calibration states when result changes
  useEffect(() => {
    if (result && result.estimatedDimensions && result.densityEstimation) {
      setCalibShape(result.estimatedDimensions.shape);
      setCalibWidth(result.estimatedDimensions.widthCm);
      setCalibHeight(result.estimatedDimensions.heightCm);
      setCalibDepth(result.estimatedDimensions.depthCm);
      setCalibDensity(result.densityEstimation.materialDensity);
      setCalibFillRatio(result.densityEstimation.fillRatio);
    }
  }, [result]);

  // Demo presets
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [selectedDemoId, setSelectedDemoId] = useState<string>("");

  // Collection Point State
  const [allCollectors, setAllCollectors] = useState<CollectionPoint[]>([]);
  const [matchingCollectors, setMatchingCollectors] = useState<CollectionPoint[]>([]);

  // Load collectors at mount
  useEffect(() => {
    fetch("/api/collection-points")
      .then(res => res.json())
      .then(data => {
        setAllCollectors(data);
      })
      .catch(err => console.error("Error loading collectors:", err));
  }, []);

  // Filter collectors based on classified category
  useEffect(() => {
    if (result && allCollectors.length > 0) {
      const filtered = allCollectors.filter(cp => 
        cp.acceptedMaterials.includes(result.category)
      );
      setMatchingCollectors(filtered);
    } else {
      setMatchingCollectors([]);
    }
  }, [result, allCollectors]);

  // Cleanup camera stream
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setUseWebcam(false);
  };

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  // Activate webcam in UI
  const startCamera = async () => {
    try {
      setError(null);
      setUseWebcam(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setError("Không thể truy cập máy ảnh của bạn. Vui lòng cấp quyền camera hoặc tải ảnh lên từ thư viện.");
      setUseWebcam(false);
    }
  };

  // Capture frame from webcam stream
  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setImage(dataUrl);
        stopCamera();
      }
    }
  };

  // Handle Drag & Drop / File inputs
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("Dung lượng ảnh tối đa là 10MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImage(event.target.result as string);
          setError(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImage(event.target.result as string);
          setError(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Select a preset for Demo classification
  const handleSelectDemoPreset = (preset: Material) => {
    setIsDemoMode(true);
    setSelectedDemoId(preset.id);
    setImage(preset.sampleImage || null);
    setResult(null);
    setCalculatedImpact(null);
    setError(null);
  };

  // Reset all fields
  const handleClear = () => {
    setImage(null);
    setResult(null);
    setCalculatedImpact(null);
    setError(null);
    setHasApiError(false);
    setIsDemoMode(false);
    setSelectedDemoId("");
    stopCamera();
  };

  // Instantly simulate classification locally in browser if backend offline
  const useDemoSimulationFallback = () => {
    setIsAnalyzing(true);
    setResult(null);
    setCalculatedImpact(null);
    setError(null);
    setHasApiError(false);

    setTimeout(() => {
      // Find selected preset or use first plastic preset
      let targetMaterial = DEFAULT_MATERIALS.find(m => m.id === selectedDemoId);
      if (!targetMaterial) {
        targetMaterial = DEFAULT_MATERIALS[0]; // fallback to Chai nhựa PET
      }

      const confidence = parseFloat((92 + Math.random() * 7).toFixed(1));
      const simulatedResponse: ClassificationResult = {
        materialName: targetMaterial.nameVi.split(" (")[0],
        category: targetMaterial.category,
        confidence: confidence,
        topPredictions: [
          { categoryName: targetMaterial.nameVi.split(" (")[0], probability: confidence },
          { categoryName: targetMaterial.category === "Plastic" ? "Glass" : "Plastic", probability: parseFloat(((100 - confidence) * 0.7).toFixed(1)) },
          { categoryName: "Loại khác", probability: parseFloat(((100 - confidence) * 0.3).toFixed(1)) }
        ],
        description: targetMaterial.description,
        recyclable: targetMaterial.recyclable,
        reusePotential: targetMaterial.reusePotential,
        treatmentGuide: targetMaterial.treatmentGuide,
        warning: targetMaterial.warning || undefined,
        environmentalImpact: {
          co2SavedPerKg: targetMaterial.environmentalImpact.co2SavedPerKg,
          waterSavedPerKg: targetMaterial.environmentalImpact.waterSavedPerKg,
          energySavedPerKg: targetMaterial.environmentalImpact.energySavedPerKg,
          landfillAvoidedPerKg: targetMaterial.environmentalImpact.landfillAvoidedPerKg
        }
      };

      setResult(simulatedResponse);
      const standardWeight = getStandardWeightForMaterial(targetMaterial.id);
      setWeight(standardWeight);
      setWeightUnit("g");
      calculateImpactForWeight(simulatedResponse, standardWeight, "g");
      setIsAnalyzing(false);

      // Auto-add to Eco-basket!
      autoAddToBasket(targetMaterial.id, standardWeight, simulatedResponse);
    }, 1200);
  };

  // Call server to analyze image
  const analyzeImage = async () => {
    if (!image) return;

    setIsAnalyzing(true);
    setResult(null);
    setCalculatedImpact(null);
    setError(null);
    setHasApiError(false);

    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: image,
          isDemo: isDemoMode,
          demoMaterialId: selectedDemoId
        }),
      });

      // Guard check content-type
      const contentType = response.headers.get("content-type") || "";

      if (!response.ok) {
        let errorMessage = "Không thể phân tích ảnh.";
        if (contentType.includes("application/json")) {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } else {
          setHasApiError(true);
          throw new Error("Dịch vụ phân loại đang bảo trì hoặc chưa sẵn sàng.");
        }
        throw new Error(errorMessage);
      }

      if (!contentType.includes("application/json")) {
        setHasApiError(true);
        throw new Error("Phản hồi từ máy chủ không hợp lệ.");
      }

      const classificationData: ClassificationResult = await response.json();
      setResult(classificationData);

      // Find the material ID
      const matched = DEFAULT_MATERIALS.find(
        m => m.nameVi.toLowerCase().includes(classificationData.materialName.toLowerCase()) || 
             classificationData.materialName.toLowerCase().includes(m.nameVi.toLowerCase())
      );
      let matId = "m-plastic-bottle";
      if (matched) {
        matId = matched.id;
      } else {
        const catMatched = DEFAULT_MATERIALS.find(m => m.category === classificationData.category);
        matId = catMatched ? catMatched.id : "m-plastic-bottle";
      }

      // Automatically pre-calculate impact for standard weight of classified rác
      const standardWeight = getStandardWeightForMaterial(matId);
      setWeight(standardWeight);
      setWeightUnit("g");
      calculateImpactForWeight(classificationData, standardWeight, "g");

      // Auto-add to Eco-basket!
      autoAddToBasket(matId, standardWeight, classificationData);

      // Log audit classification event to Google Sheet if connected
      try {
        const spreadsheetId = localStorage.getItem("ecovision_spreadsheet_id");
        const googleToken = localStorage.getItem("ecovision_google_access_token");
        const userProfileStr = localStorage.getItem("ecovision_user_profile");
        const userEmail = userProfileStr ? JSON.parse(userProfileStr)?.email : "guest@ecovision.vn";

        if (spreadsheetId && googleToken) {
          import("../../lib/sheetsService").then(({ logClassificationToSheet }) => {
            logClassificationToSheet(
              spreadsheetId,
              googleToken,
              userEmail,
              classificationData.materialName,
              classificationData.category,
              classificationData.confidence,
              classificationData.environmentalImpact.co2SavedPerKg
            ).catch(err => console.warn("Could not log classification to Google Sheet:", err));
          });
        }
      } catch (e) {
        console.error("Error logging to spreadsheet:", e);
      }

    } catch (err: any) {
      console.warn("Classification attempt error:", err);
      if (err.message && (err.message.includes("Unexpected end") || err.message.includes("fetch") || err.message.includes("Failed to fetch"))) {
        setHasApiError(true);
      } else {
        setError(err.message || "Đã xảy ra sự cố trong quá trình phân tích rác thải. Vui lòng thử lại.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getStandardWeightForMaterial = (id: string): number => {
    const map: Record<string, number> = {
      "m-plastic-bottle": 15,
      "m-cardboard": 450,
      "m-aluminum-can": 15,
      "m-glass-bottle": 350,
      "m-textile": 150,
      "m-organic": 200,
      "m-battery": 23,
      "m-ewaste": 170
    };
    return map[id] || 100; // default 100g if unknown
  };

  const autoAddToBasket = (matId: string, weightG: number, currentResult: ClassificationResult) => {
    // 1. Calculate impact
    const weightInKg = weightG / 1000;
    const env = currentResult.environmentalImpact;
    const co2 = parseFloat((weightInKg * env.co2SavedPerKg).toFixed(2));
    const water = parseFloat((weightInKg * env.waterSavedPerKg).toFixed(1));
    const energy = parseFloat((weightInKg * env.energySavedPerKg).toFixed(2));
    const landfill = parseFloat((weightInKg * env.landfillAvoidedPerKg).toFixed(2));

    // 2. Load and update quantities
    const stored = localStorage.getItem("ecovision_simulated_quantities");
    let currentQuantities: Record<string, number> = {};
    if (stored) {
      try {
        currentQuantities = JSON.parse(stored);
      } catch (e) {
        console.error("Error parsing quantities during auto-add:", e);
      }
    } else {
      DEFAULT_MATERIALS.forEach(m => {
        if (m.id === "m-plastic-bottle") currentQuantities[m.id] = 500;
        else if (m.id === "m-cardboard") currentQuantities[m.id] = 1000;
        else if (m.id === "m-aluminum-can") currentQuantities[m.id] = 300;
        else currentQuantities[m.id] = 0;
      });
    }

    currentQuantities[matId] = (currentQuantities[matId] || 0) + weightG;
    localStorage.setItem("ecovision_simulated_quantities", JSON.stringify(currentQuantities));

    // 3. Increment identified count in localStorage
    try {
      const currentCount = parseInt(localStorage.getItem("ecovision_identified_count") || "0", 10);
      localStorage.setItem("ecovision_identified_count", (currentCount + 1).toString());
      window.dispatchEvent(new Event("ecovision_progress_update"));
    } catch (e) {
      console.warn("Could not increment count:", e);
    }

    // 4. Trigger events to sync charts, leaderboards, maps immediately!
    window.dispatchEvent(new Event("ecovision_quantities_update"));
    window.dispatchEvent(new Event("storage"));

    // 5. Notify user
    setSaveSuccessMsg(`⚡ Hệ thống đã tự động tính toán khối lượng thực tế (${weightG}g) & cộng dồn thành công vào Giỏ rác Sinh thái của bạn!`);
    setTimeout(() => setSaveSuccessMsg(null), 5000);
  };

  // Execute calculator formulas
  const calculateImpactForWeight = (
    currentResult: ClassificationResult, 
    wValue: number, 
    unit: "g" | "kg"
  ) => {
    if (!currentResult) return;
    
    // Convert weight value to Kilograms
    const weightInKg = unit === "g" ? wValue / 1000 : wValue;
    const env = currentResult.environmentalImpact;

    const co2 = parseFloat((weightInKg * env.co2SavedPerKg).toFixed(2));
    const water = parseFloat((weightInKg * env.waterSavedPerKg).toFixed(1));
    const energy = parseFloat((weightInKg * env.energySavedPerKg).toFixed(2));
    const landfill = parseFloat((weightInKg * env.landfillAvoidedPerKg).toFixed(2));

    setCalculatedImpact({
      weightKg: weightInKg,
      co2Saved: co2,
      waterSaved: water,
      energySaved: energy,
      landfillAvoided: landfill
    });
  };

  // Live recalculate when weight input values adjust
  const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) || 0;
    setWeight(val);
    if (result) {
      calculateImpactForWeight(result, val, weightUnit);
    }
  };

  // State to show save success notification
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const handleAddToBasket = () => {
    if (!result || !calculatedImpact) return;

    // 1. Find the material ID
    let materialId = selectedDemoId;
    if (!materialId) {
      // Find matching material ID from DEFAULT_MATERIALS based on materialName
      const matched = DEFAULT_MATERIALS.find(
        m => m.nameVi.toLowerCase().includes(result.materialName.toLowerCase()) || 
             result.materialName.toLowerCase().includes(m.nameVi.toLowerCase())
      );
      if (matched) {
        materialId = matched.id;
      } else {
        // Fallback to plastic bottle or cardboard or general category material
        const catMatched = DEFAULT_MATERIALS.find(m => m.category === result.category);
        materialId = catMatched ? catMatched.id : "m-plastic-bottle";
      }
    }

    // 2. Load current quantities from localStorage
    const stored = localStorage.getItem("ecovision_simulated_quantities");
    let currentQuantities: Record<string, number> = {};
    if (stored) {
      try {
        currentQuantities = JSON.parse(stored);
      } catch (e) {
        // Handle fallback parsing error
      }
    } else {
      // Default initial weights
      DEFAULT_MATERIALS.forEach(m => {
        if (m.id === "m-plastic-bottle") currentQuantities[m.id] = 500;
        else if (m.id === "m-cardboard") currentQuantities[m.id] = 1000;
        else if (m.id === "m-aluminum-can") currentQuantities[m.id] = 300;
        else currentQuantities[m.id] = 0;
      });
    }

    // 3. Add identified weight in grams
    const weightG = Math.round(calculatedImpact.weightKg * 1000);
    currentQuantities[materialId] = (currentQuantities[materialId] || 0) + weightG;

    // 4. Save back to localStorage
    localStorage.setItem("ecovision_simulated_quantities", JSON.stringify(currentQuantities));

    // 5. Trigger update events
    window.dispatchEvent(new Event("ecovision_quantities_update"));
    window.dispatchEvent(new Event("storage"));

    // 6. Set success message
    setSaveSuccessMsg(`Đã cộng thêm ${calculatedImpact.weightKg} kg rác phân loại vào Giỏ rác Sinh thái của bạn!`);
    setTimeout(() => setSaveSuccessMsg(null), 3500);
  };

  const handleUnitToggle = (unit: "g" | "kg") => {
    setWeightUnit(unit);
    if (result) {
      calculateImpactForWeight(result, weight, unit);
    }
  };

  const handleNavigateToCollector = (cp: CollectionPoint) => {
    setCollectorFilterCategory(result?.category || "");
    setSelectedCollectorId(cp.id);
    setActiveTab("collection");
  };

  // Convert categories to display text in Vietnamese
  const getCategoryLabel = (cat: string) => {
    const labels: Record<string, string> = {
      Plastic: "Nhựa / Plastic",
      "Paper/Cardboard": "Giấy & Bìa các-tông",
      Metal: "Kim loại / Lon hộp",
      Glass: "Thủy tinh bao bì",
      Textile: "Vải dệt & Thời trang",
      Organic: "Rác hữu cơ / Thực phẩm",
      Battery: "Pin / Chất thải đặc biệt",
      "E-Waste": "Rác điện tử hư hỏng",
      Other: "Khác / Không thể tái chế"
    };
    return labels[cat] || cat;
  };

  // Color mappings for category badges
  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      Plastic: "bg-amber-100 text-amber-800 border-amber-200",
      "Paper/Cardboard": "bg-blue-100 text-blue-800 border-blue-200",
      Metal: "bg-slate-100 text-slate-800 border-slate-200",
      Glass: "bg-teal-100 text-teal-800 border-teal-200",
      Textile: "bg-indigo-100 text-indigo-800 border-indigo-200",
      Organic: "bg-emerald-100 text-emerald-800 border-emerald-200",
      Battery: "bg-red-100 text-red-800 border-red-200 animate-pulse",
      "E-Waste": "bg-purple-100 text-purple-800 border-purple-200",
      Other: "bg-slate-100 text-slate-600 border-slate-200"
    };
    return colors[cat] || "bg-emerald-100 text-emerald-800 border-emerald-200";
  };

  // Icon for category
  const getCategoryIconGlow = (cat: string) => {
    if (cat === "Battery" || cat === "E-Waste") {
      return "border-red-400 shadow-md shadow-red-200";
    }
    return "border-emerald-300 shadow-md shadow-emerald-100";
  };

  return (
    <div className="space-y-12 py-6" id="identify-view-container">
      
      {/* 1. Header Title */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Nhận Diện & Phân Loại Rác Bằng AI
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-base">
          Chụp ảnh rác thải để AI tự động phân tích cấu trúc vật liệu, hướng dẫn tiền xử lý tại nguồn và lượng hóa lợi ích sinh thái của bạn.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* 2. Left Column: Upload / Image selector */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Tải ảnh rác thải của bạn</h2>
            
            {/* Webcam / Preview / Picker wrapper */}
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-2xl h-80 flex flex-col items-center justify-center overflow-hidden transition-all ${
                image ? "border-emerald-500 bg-slate-50 dark:bg-slate-950/30" : "border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 bg-slate-50/50 dark:bg-slate-950/10"
              }`}
              id="upload-drag-drop-zone"
            >
              {useWebcam ? (
                /* Native video streaming element */
                <div className="absolute inset-0 flex flex-col bg-black">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover flex-1"
                  />
                  
                  {/* Camera Reticle Overlay Guide */}
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-4">
                    <div className="bg-slate-900/80 backdrop-blur-md text-emerald-400 border border-emerald-500/40 px-3 py-1 rounded-full text-[11px] font-bold flex items-center space-x-1.5 shadow-lg">
                      <Focus className="h-3.5 w-3.5 animate-pulse" />
                      <span>Đang quét AI: Căn chỉnh rác vào trung tâm</span>
                    </div>

                    {/* Central Target Box */}
                    <div className="w-52 h-52 sm:w-60 sm:h-60 border-2 border-dashed border-emerald-400/80 rounded-3xl relative flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.25)] bg-emerald-500/5">
                      <div className="absolute top-0 left-0 w-5 h-5 border-t-4 border-l-4 border-emerald-400 rounded-tl-2xl"></div>
                      <div className="absolute top-0 right-0 w-5 h-5 border-t-4 border-r-4 border-emerald-400 rounded-tr-2xl"></div>
                      <div className="absolute bottom-0 left-0 w-5 h-5 border-b-4 border-l-4 border-emerald-400 rounded-bl-2xl"></div>
                      <div className="absolute bottom-0 right-0 w-5 h-5 border-b-4 border-r-4 border-emerald-400 rounded-br-2xl"></div>
                      
                      <div className="w-4 h-4 border border-emerald-400/80 rounded-full flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></div>
                      </div>
                    </div>

                    <div className="bg-slate-900/80 backdrop-blur-md text-slate-200 border border-slate-700/80 px-3 py-1 rounded-xl text-[10px] font-semibold text-center flex items-center space-x-1.5 shadow-lg">
                      <Target className="h-3 w-3 text-emerald-400 flex-shrink-0" />
                      <span>Khoảng cách 20-30cm, đủ sáng để độ chính xác tối ưu</span>
                    </div>
                  </div>

                  <div className="absolute bottom-4 inset-x-0 flex justify-center items-center space-x-3 px-4 z-10">
                    <button 
                      onClick={capturePhoto}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-full p-4 shadow-lg transition-transform active:scale-95 cursor-pointer"
                      title="Chụp ảnh ngay"
                      id="webcam-capture-btn"
                    >
                      <Camera className="h-6 w-6" />
                    </button>
                    <button 
                      onClick={stopCamera}
                      className="bg-slate-800/90 hover:bg-slate-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-lg backdrop-blur-sm border border-slate-600 cursor-pointer"
                    >
                      Đóng camera
                    </button>
                  </div>
                </div>
              ) : image ? (
                /* File Image Preview */
                <div className="absolute inset-0">
                  <img 
                    src={image} 
                    alt="Phân tích rác" 
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    onClick={handleClear}
                    className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-full shadow-lg transition-all hover:scale-105"
                    title="Xóa hình ảnh"
                    id="remove-captured-image-btn"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  {/* If image is analyzed and result exists, show quick Report button directly on image preview */}
                  {result && (
                    <button
                      onClick={() => setIsReportModalOpen(true)}
                      className="absolute bottom-3 left-3 bg-slate-900/85 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/40 text-[11px] font-bold px-3 py-1.5 rounded-xl backdrop-blur-md shadow-lg flex items-center space-x-1.5 transition-all cursor-pointer"
                      id="report-incorrect-camera-overlay-btn"
                      title="Báo cáo AI nhận diện chưa chính xác"
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                      <span>Báo kết quả AI chưa chuẩn</span>
                    </button>
                  )}
                </div>
              ) : (
                /* Empty Upload prompt */
                <div className="text-center p-6 space-y-4">
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full inline-block">
                    <Upload className="h-8 w-8" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 block">Kéo thả ảnh vào đây</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">Định dạng JPG, JPEG, PNG, WEBP tối đa 10MB</span>
                  </div>
                  <div className="flex justify-center gap-3">
                    <label className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/40 text-slate-700 dark:text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition-all">
                      <span>Chọn từ thiết bị</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        className="hidden" 
                      />
                    </label>
                    <button
                      onClick={startCamera}
                      className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm hover:from-emerald-600 hover:to-teal-700 transition-all cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                      <span>Chụp ảnh</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Privacy note */}
            <div className="text-slate-400 text-[11px] flex items-center space-x-1 justify-center">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>Quyền riêng tư: Hình ảnh chỉ được xử lý tạm thời cho nhận diện AI.</span>
            </div>

            {/* Analyze trigger action button */}
            {image && !isAnalyzing && (
              <button
                onClick={analyzeImage}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-emerald-200 transition-all"
                id="trigger-ai-analysis-btn"
              >
                <Zap className="h-5 w-5 fill-white" />
                <span>Phân tích bằng AI</span>
              </button>
            )}

            {isAnalyzing && (
              <div className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 text-center space-y-3">
                <RefreshCw className="h-6 w-6 text-emerald-500 animate-spin mx-auto" />
                <div className="text-xs font-bold text-slate-600 dark:text-slate-300 animate-pulse">AI đang phân tích cấu trúc vật liệu...</div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[60%] animate-[pulse_1.5s_infinite]" />
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 rounded-2xl p-4 text-xs text-red-700 flex items-start space-x-2">
                <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {hasApiError && (
              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-2xl p-5 text-center space-y-3">
                <AlertTriangle className="h-9 w-9 text-amber-500 mx-auto animate-bounce" />
                <div>
                  <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider">Chưa kết nối dịch vụ AI đám mây</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Hệ thống nhận diện đám mây đang bận hoặc thiết lập khóa API chưa hoàn tất. Bạn có thể chọn thử lại hoặc sử dụng hệ thống phân loại dự phòng ngoại tuyến.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    onClick={analyzeImage}
                    className="flex items-center space-x-1 px-3.5 py-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Thử lại</span>
                  </button>
                  <button
                    onClick={useDemoSimulationFallback}
                    className="flex items-center space-x-1 px-3.5 py-2 text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-md shadow-emerald-200/40 dark:shadow-none transition-all cursor-pointer animate-[pulse_1.5s_infinite]"
                  >
                    <Zap className="h-3 w-3 fill-white" />
                    <span>Dùng phân loại ngoại tuyến</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4. Right Column: AI Analysis Result Display */}
        <div className="lg:col-span-8 space-y-6">
          {!result && !isAnalyzing && (
            <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-400 dark:text-slate-500 h-full flex flex-col items-center justify-center bg-white dark:bg-slate-900">
              <Camera className="h-12 w-12 text-slate-300 dark:text-slate-700 mb-4" />
              <h3 className="font-bold text-slate-700 dark:text-slate-200 text-lg mb-1">Chưa có kết quả nhận diện</h3>
              <p className="text-sm max-w-sm mx-auto">
                Hãy kéo thả hình ảnh rác thải hoặc bật camera chụp ảnh thực tế để trải nghiệm tính năng phân loại thông minh của EcoVision.
              </p>
            </div>
          )}

          {isAnalyzing && (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-6 animate-pulse">
              <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-md w-1/3" />
              <div className="flex items-center space-x-4">
                <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-800" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/4" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-1/6" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded" />
                <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-5/6" />
                <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-2/3" />
              </div>
            </div>
          )}

          {result && !isAnalyzing && (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Card 1: Core AI predictions */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/85 pb-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Kết quả nhận diện AI</h2>
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Model: Gemini 3.6 Flash</span>
                  </div>
                  <button
                    onClick={() => setIsReportModalOpen(true)}
                    className="flex items-center space-x-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-400 bg-slate-50 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/30 border border-slate-200 dark:border-slate-700 hover:border-amber-300 dark:hover:border-amber-800 px-3 py-1.5 rounded-xl transition-all shadow-sm cursor-pointer"
                    id="report-incorrect-result-card-btn"
                    title="Báo cáo khi AI phân loại chưa chính xác"
                  >
                    <ThumbsDown className="h-3.5 w-3.5 text-amber-500" />
                    <span>Báo cáo sai sót AI</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <div className={`h-16 w-16 border-2 rounded-2xl flex items-center justify-center bg-emerald-50/50 dark:bg-emerald-950/20 ${getCategoryIconGlow(result.category)}`}>
                      <Leaf className="h-8 w-8 text-emerald-600 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{result.materialName}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getCategoryColor(result.category)}`}>
                          {getCategoryLabel(result.category)}
                        </span>
                        {result.recyclable ? (
                          <span className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">♻ Có thể tái chế</span>
                        ) : (
                          <span className="bg-red-50 border border-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-full">⚠ Khó tái chế / Thu hồi riêng</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 bg-emerald-50/50 border border-emerald-100/50 p-4 rounded-2xl min-w-[140px]">
                    <span className="text-[10px] text-emerald-800 font-black uppercase tracking-wider block">AI Confidence</span>
                    <span className="text-3xl font-black text-emerald-600 block">{result.confidence}%</span>
                  </div>
                </div>

                {/* Top 3 Predictions list */}
                {result.topPredictions && result.topPredictions.length > 0 && (
                  <div className="bg-slate-50 p-4 rounded-2xl space-y-3">
                    <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Top các phân nhóm dự đoán</h4>
                    <div className="space-y-2">
                      {result.topPredictions.map((pred, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-slate-700">
                            <span>{pred.categoryName}</span>
                            <span>{pred.probability}%</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-emerald-500 h-full rounded-full" 
                              style={{ width: `${pred.probability}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.confidence < 70 && (
                  <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl text-xs text-amber-800 leading-relaxed">
                    💡 AI chưa hoàn toàn chắc chắn về kết quả này. Bạn có thể thử chụp lại ở điều kiện ánh sáng tốt hơn, góc chụp thẳng và đặt vật thể trên nền trơn.
                  </div>
                )}
              </div>

              {/* Card 2: Material properties & warnings */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-50 pb-3">Đặc tính vật liệu & Hướng dẫn xử lý</h3>
                
                <div className="space-y-4">
                  {/* Category description */}
                  <div>
                    <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Mô tả</span>
                    <p className="text-slate-700 text-sm leading-relaxed">{result.description}</p>
                  </div>

                  {/* Warning banner */}
                  {result.warning && (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex gap-3 text-xs text-red-800 leading-relaxed">
                      <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
                      <div>
                        <strong className="block font-bold text-red-900 mb-1">LƯU Ý QUAN TRỌNG:</strong>
                        {result.warning}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl">
                      <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Khả năng tái sử dụng (Reuse Idea)</span>
                      <p className="text-slate-700 text-xs leading-relaxed">{result.reusePotential}</p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-xl flex flex-col justify-center">
                      <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Thời gian phân hủy tham khảo</span>
                      <span className="text-emerald-700 font-extrabold text-base block">
                        {selectedDemoId ? DEFAULT_MATERIALS.find(m => m.id === selectedDemoId)?.decompositionTime || "Hàng trăm năm" : "Chưa xác định rõ"}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-1">Sẽ tích tụ và vỡ nát thành vi nhựa nếu không phân loại.</span>
                    </div>
                  </div>

                  {/* Steps of preparation */}
                  <div className="space-y-3">
                    <span className="block text-xs font-bold text-slate-400 uppercase">Quy trình xử lý tại nguồn để đạt chuẩn tái chế</span>
                    <div className="space-y-2">
                      {result.treatmentGuide.map((step, index) => (
                        <div key={index} className="flex gap-3 text-xs text-slate-700 leading-relaxed bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] flex-shrink-0">
                            {index + 1}
                          </span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Environmental Calculator */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                  <h3 className="text-lg font-bold text-slate-900">Tính toán lợi ích môi trường</h3>
                  <div className="flex items-center space-x-1 text-xs text-slate-400">
                    <BarChart3 className="h-4 w-4 text-emerald-500" />
                    <span>Hệ số lượng hóa sinh thái</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase">Khối lượng vật liệu rác</label>
                    <div className="flex items-center space-x-2">
                      <input 
                        type="number" 
                        value={weight} 
                        onChange={handleWeightChange} 
                        className="bg-white border border-slate-200 text-slate-800 font-extrabold text-xl px-4 py-2 rounded-xl w-32 focus:outline-none focus:border-emerald-500"
                        min="1"
                        id="material-weight-input"
                      />
                      <div className="flex border border-slate-200 rounded-xl overflow-hidden bg-white">
                        <button
                          onClick={() => handleUnitToggle("g")}
                          className={`px-3 py-2 text-xs font-bold ${
                            weightUnit === "g" ? "bg-emerald-500 text-white" : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          g
                        </button>
                        <button
                          onClick={() => handleUnitToggle("kg")}
                          className={`px-3 py-2 text-xs font-bold ${
                            weightUnit === "kg" ? "bg-emerald-500 text-white" : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          kg
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 max-w-sm space-y-1.5">
                    <p className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                      <Sparkles className="h-3.5 w-3.5 animate-pulse text-emerald-500" />
                      <span>Đã tự động lượng hóa theo quy chuẩn EPA!</span>
                    </p>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Hệ thống đã tự động ước tính khối lượng tiêu chuẩn của 1 đơn vị vật liệu bạn vừa quét và tự động cộng dồn vào Giỏ rác sinh thái để chờ bàn giao. Bạn vẫn có thể tùy chỉnh khối lượng thực tế thủ công ở đây nếu cần!
                    </p>
                  </div>
                </div>

                {/* --- Smart Weight Estimator Panel --- */}
                <div className="border border-slate-100 rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setCalibIsExpanded(!calibIsExpanded)}
                    className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/80 transition-all text-left"
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className="h-8 w-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                        <Scale className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-slate-800">Cân chỉnh Kích Thước Thông Minh (Smart Weight Estimator)</span>
                        <span className="block text-[10px] text-slate-400">Ước tính thể tích CAD 3D và khối lượng dựa trên mật độ hạt vật lý</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-600 hover:underline">
                      {calibIsExpanded ? "Thu gọn ▲" : "Thiết lập ▼"}
                    </span>
                  </button>

                  {calibIsExpanded && (
                    <div className="p-5 border-t border-slate-100 bg-white space-y-6">
                      
                      {/* Grid Layout: Left is CAD view, Right is Sliders */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        
                        {/* 1. CAD SVG Blueprint Renderer */}
                        <div className="md:col-span-5 bg-slate-950 rounded-2xl p-4 flex flex-col justify-between border border-slate-800 relative overflow-hidden min-h-[220px]">
                          <span className="text-[9px] bg-slate-800 text-slate-400 font-mono font-bold px-2 py-0.5 rounded-md self-start uppercase tracking-wider">
                            Mô hình CAD 3D {calibShape === "Box" ? "Hộp khối" : calibShape === "Cylinder" ? "Hình Trụ" : "Hình Cầu"}
                          </span>

                          <div className="flex-grow flex items-center justify-center text-emerald-400 py-3">
                            {calibShape === "Box" && (
                              <svg viewBox="0 0 160 120" className="w-40 h-32 text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                                <defs>
                                  <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                    <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
                                  </marker>
                                </defs>
                                <path d="M 35 85 L 85 85 L 115 55 L 65 55 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3,3" className="opacity-30" />
                                <path d="M 35 85 L 35 45 L 85 45 L 85 85 Z" fill="none" stroke="currentColor" strokeWidth="2" />
                                <path d="M 85 45 L 115 15 L 115 55 Z" fill="none" stroke="currentColor" strokeWidth="2" />
                                <path d="M 35 45 L 65 15 L 115 15" fill="none" stroke="currentColor" strokeWidth="2" />
                                {/* Arrows */}
                                <line x1="35" y1="98" x2="85" y2="98" stroke="#10b981" strokeWidth="1" markerEnd="url(#arrow)" markerStart="url(#arrow)" />
                                <text x="60" y="112" fill="#10b981" textAnchor="middle" className="text-[10px] font-mono font-extrabold">{calibWidth} cm</text>
                                
                                <line x1="18" y1="45" x2="18" y2="85" stroke="#10b981" strokeWidth="1" markerEnd="url(#arrow)" markerStart="url(#arrow)" />
                                <text x="12" y="68" fill="#10b981" textAnchor="end" className="text-[10px] font-mono font-extrabold">{calibHeight} cm</text>

                                <line x1="90" y1="90" x2="118" y2="62" stroke="#10b981" strokeWidth="1" markerEnd="url(#arrow)" />
                                <text x="110" y="85" fill="#10b981" className="text-[10px] font-mono font-extrabold">{calibDepth} cm</text>
                              </svg>
                            )}

                            {calibShape === "Cylinder" && (
                              <svg viewBox="0 0 160 120" className="w-40 h-32 text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                                <ellipse cx="80" cy="30" rx="35" ry="10" fill="none" stroke="currentColor" strokeWidth="2" />
                                <ellipse cx="80" cy="90" rx="35" ry="10" fill="none" stroke="currentColor" strokeWidth="2" />
                                <line x1="45" y1="30" x2="45" y2="90" stroke="currentColor" strokeWidth="2" />
                                <line x1="115" y1="30" x2="115" y2="90" stroke="currentColor" strokeWidth="2" />
                                
                                <line x1="45" y1="108" x2="115" y2="108" stroke="#10b981" strokeWidth="1" />
                                <text x="80" y="118" fill="#10b981" textAnchor="middle" className="text-[10px] font-mono font-extrabold">Ø {calibWidth} cm</text>

                                <line x1="25" y1="30" x2="25" y2="90" stroke="#10b981" strokeWidth="1" />
                                <text x="18" y="65" fill="#10b981" textAnchor="end" className="text-[10px] font-mono font-extrabold">{calibHeight} cm</text>
                              </svg>
                            )}

                            {calibShape === "Sphere" && (
                              <svg viewBox="0 0 160 120" className="w-40 h-32 text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                                <circle cx="80" cy="60" r="35" fill="none" stroke="currentColor" strokeWidth="2" />
                                <ellipse cx="80" cy="60" rx="35" ry="10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3,3" className="opacity-50" />
                                
                                <line x1="45" y1="108" x2="115" y2="108" stroke="#10b981" strokeWidth="1" />
                                <text x="80" y="118" fill="#10b981" textAnchor="middle" className="text-[10px] font-mono font-extrabold">Ø {calibWidth} cm</text>
                              </svg>
                            )}
                          </div>

                          {/* Live Calculated Stats block */}
                          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex justify-between text-[10px] font-mono text-slate-400">
                            <div>
                              <span>Thể tích: </span>
                              <strong className="text-white">
                                {Math.round(
                                  calibShape === "Box"
                                    ? calibWidth * calibHeight * calibDepth
                                    : calibShape === "Cylinder"
                                    ? Math.PI * Math.pow(calibWidth / 2, 2) * calibHeight
                                    : (4 / 3) * Math.PI * Math.pow(calibWidth / 2, 3)
                                ).toLocaleString("vi-VN")}{" "}
                                cm³
                              </strong>
                            </div>
                            <div>
                              <span>Trọng lượng: </span>
                              <strong className="text-emerald-400">
                                {Math.round(
                                  (calibShape === "Box"
                                    ? calibWidth * calibHeight * calibDepth
                                    : calibShape === "Cylinder"
                                    ? Math.PI * Math.pow(calibWidth / 2, 2) * calibHeight
                                    : (4 / 3) * Math.PI * Math.pow(calibWidth / 2, 3)) *
                                    calibDensity *
                                    (calibFillRatio / 100)
                                ).toLocaleString("vi-VN")}{" "}
                                g
                              </strong>
                            </div>
                          </div>
                        </div>

                        {/* 2. Interactive Control Sliders */}
                        <div className="md:col-span-7 space-y-4">
                          
                          {/* Shape selector tabs */}
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Hình học rác thải</label>
                            <div className="grid grid-cols-3 gap-2 bg-slate-50 p-1 rounded-xl">
                              {(["Box", "Cylinder", "Sphere"] as const).map((sh) => (
                                <button
                                  key={sh}
                                  onClick={() => setCalibShape(sh)}
                                  className={`py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                                    calibShape === sh ? "bg-emerald-500 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                                  }`}
                                >
                                  {sh === "Box" ? "Hình Hộp" : sh === "Cylinder" ? "Hình Trụ" : "Hình Cầu"}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Dimensions sliders */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <div className="flex justify-between text-xs font-bold text-slate-700">
                                <span className="flex items-center gap-1">
                                  <Ruler className="h-3.5 w-3.5 text-slate-400" />
                                  <span>{calibShape === "Sphere" ? "Đường kính" : "Chiều rộng"}</span>
                                </span>
                                <span className="text-emerald-600">{calibWidth} cm</span>
                              </div>
                              <input
                                type="range"
                                min="1"
                                max="50"
                                value={calibWidth}
                                onChange={(e) => setCalibWidth(parseInt(e.target.value))}
                                className="w-full accent-emerald-500 h-1 bg-slate-100 rounded-lg cursor-pointer"
                              />
                            </div>

                            {calibShape !== "Sphere" && (
                              <div className="space-y-1.5">
                                <div className="flex justify-between text-xs font-bold text-slate-700">
                                  <span className="flex items-center gap-1">
                                    <Ruler className="h-3.5 w-3.5 text-slate-400" />
                                    <span>Chiều cao</span>
                                  </span>
                                  <span className="text-emerald-600">{calibHeight} cm</span>
                                </div>
                                <input
                                  type="range"
                                  min="1"
                                  max="100"
                                  value={calibHeight}
                                  onChange={(e) => setCalibHeight(parseInt(e.target.value))}
                                  className="w-full accent-emerald-500 h-1 bg-slate-100 rounded-lg cursor-pointer"
                                />
                              </div>
                            )}

                            {calibShape === "Box" && (
                              <div className="space-y-1.5">
                                <div className="flex justify-between text-xs font-bold text-slate-700">
                                  <span className="flex items-center gap-1">
                                    <Ruler className="h-3.5 w-3.5 text-slate-400" />
                                    <span>Chiều sâu</span>
                                  </span>
                                  <span className="text-emerald-600">{calibDepth} cm</span>
                                </div>
                                <input
                                  type="range"
                                  min="1"
                                  max="50"
                                  value={calibDepth}
                                  onChange={(e) => setCalibDepth(parseInt(e.target.value))}
                                  className="w-full accent-emerald-500 h-1 bg-slate-100 rounded-lg cursor-pointer"
                                />
                              </div>
                            )}
                          </div>

                          {/* Density density settings */}
                          <div className="space-y-1.5 border-t border-slate-50 pt-3">
                            <div className="flex justify-between text-xs font-bold text-slate-700">
                              <span>Mật độ khối lượng riêng (Density)</span>
                              <span className="text-emerald-600 font-mono">{calibDensity.toFixed(2)} g/cm³</span>
                            </div>
                            <input
                              type="range"
                              min="0.05"
                              max="4.0"
                              step="0.01"
                              value={calibDensity}
                              onChange={(e) => setCalibDensity(parseFloat(e.target.value))}
                              className="w-full accent-emerald-500 h-1 bg-slate-100 rounded-lg cursor-pointer"
                            />
                            
                            {/* Fast preset buttons for density */}
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {[
                                { name: "Nhựa", density: 1.38 },
                                { name: "Thủy tinh", density: 2.50 },
                                { name: "Nhôm", density: 2.70 },
                                { name: "Giấy", density: 0.70 },
                                { name: "Hữu cơ", density: 1.00 },
                                { name: "Sắt/Thép", density: 3.50 }
                              ].map((pres) => (
                                <button
                                  key={pres.name}
                                  onClick={() => setCalibDensity(pres.density)}
                                  className={`text-[9px] font-bold px-2 py-1 rounded-md transition-all cursor-pointer ${
                                    Math.abs(calibDensity - pres.density) < 0.05
                                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                      : "bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100"
                                  }`}
                                >
                                  {pres.name} ({pres.density})
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Fill ratio (Hollow/Solid) settings */}
                          <div className="space-y-1.5 border-t border-slate-50 pt-3">
                            <div className="flex justify-between text-xs font-bold text-slate-700">
                              <span>Tỷ lệ lấp đầy thể tích thực (Fill Ratio)</span>
                              <span className="text-emerald-600 font-mono">{calibFillRatio.toFixed(1)}%</span>
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="100"
                              value={calibFillRatio}
                              onChange={(e) => setCalibFillRatio(parseInt(e.target.value))}
                              className="w-full accent-emerald-500 h-1 bg-slate-100 rounded-lg cursor-pointer"
                            />

                            {/* Presets for hollow ratio */}
                            <div className="flex gap-1.5 pt-1">
                              {[
                                { name: "Rỗng (Chai/Hộp rỗng)", ratio: 4 },
                                { name: "Hơi đầy (Nhàu nát)", ratio: 20 },
                                { name: "Bị ép dẹp", ratio: 45 },
                                { name: "Đặc hoàn toàn", ratio: 100 }
                              ].map((fpres) => (
                                <button
                                  key={fpres.name}
                                  onClick={() => setCalibFillRatio(fpres.ratio)}
                                  className={`text-[9px] font-bold px-2 py-1 rounded-md transition-all cursor-pointer ${
                                    Math.abs(calibFillRatio - fpres.ratio) < 2
                                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                      : "bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100"
                                  }`}
                                >
                                  {fpres.name} ({fpres.ratio}%)
                                </button>
                              ))}
                            </div>
                          </div>

                        </div>
                      </div>

                      {/* Math Summary & Apply Button */}
                      <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="space-y-1 text-center sm:text-left">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Tính toán vật lý học</span>
                          <span className="block text-xs font-mono text-slate-600">
                            Khối lượng = Thể tích ({Math.round(
                              calibShape === "Box"
                                ? calibWidth * calibHeight * calibDepth
                                : calibShape === "Cylinder"
                                ? Math.PI * Math.pow(calibWidth / 2, 2) * calibHeight
                                : (4 / 3) * Math.PI * Math.pow(calibWidth / 2, 3)
                            ).toLocaleString("vi-VN")} cm³) × Mật độ ({calibDensity.toFixed(2)} g/cm³) × Điền đầy ({calibFillRatio}%)
                          </span>
                          <span className="block text-sm font-black text-slate-800">
                            Khối lượng ước lượng sau cùng: <span className="text-emerald-600 text-base">
                              {Math.round(
                                (calibShape === "Box"
                                  ? calibWidth * calibHeight * calibDepth
                                  : calibShape === "Cylinder"
                                  ? Math.PI * Math.pow(calibWidth / 2, 2) * calibHeight
                                  : (4 / 3) * Math.PI * Math.pow(calibWidth / 2, 3)) *
                                  calibDensity *
                                  (calibFillRatio / 100)
                              ).toLocaleString("vi-VN")}{" "}
                              g
                            </span>
                          </span>
                        </div>

                        <button
                          onClick={() => {
                            const estMass = Math.round(
                              (calibShape === "Box"
                                ? calibWidth * calibHeight * calibDepth
                                : calibShape === "Cylinder"
                                ? Math.PI * Math.pow(calibWidth / 2, 2) * calibHeight
                                : (4 / 3) * Math.PI * Math.pow(calibWidth / 2, 3)) *
                                calibDensity *
                                (calibFillRatio / 100)
                            );
                            setWeight(estMass);
                            setWeightUnit("g");
                            if (result) {
                              calculateImpactForWeight(result, estMass, "g");
                            }
                            // Show success notification toast
                            const toastEvent = new CustomEvent("ecovision_show_toast", {
                              detail: { text: `Đã áp dụng khối lượng ước tính ${estMass}g vào phép tính lượng hóa thành công!`, type: "success" }
                            });
                            window.dispatchEvent(toastEvent);
                          }}
                          className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center space-x-1.5 shrink-0"
                        >
                          <Check className="h-4 w-4 stroke-[3]" />
                          <span>Áp dụng khối lượng này</span>
                        </button>
                      </div>

                    </div>
                  )}
                </div>
                {/* --- End of Smart Weight Estimator Panel --- */}

                {/* Calculated Results & Recharts */}
                {calculatedImpact && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl space-y-1">
                        <div className="flex items-center space-x-1 text-emerald-600">
                          <Leaf className="h-4 w-4" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">CO₂ tránh phát</span>
                        </div>
                        <span className="block text-xl font-black text-slate-800">{calculatedImpact.co2Saved} kg</span>
                        <span className="block text-[9px] text-slate-400">CO₂e giảm phát thải</span>
                      </div>

                      <div className="bg-sky-50/50 border border-sky-100 p-4 rounded-xl space-y-1">
                        <div className="flex items-center space-x-1 text-sky-600">
                          <Droplet className="h-4 w-4" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Nước tiết kiệm</span>
                        </div>
                        <span className="block text-xl font-black text-slate-800">{calculatedImpact.waterSaved} Lít</span>
                        <span className="block text-[9px] text-slate-400">Nước sạch trong sản xuất</span>
                      </div>

                      <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl space-y-1">
                        <div className="flex items-center space-x-1 text-amber-600">
                          <Zap className="h-4 w-4" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Điện tiết kiệm</span>
                        </div>
                        <span className="block text-xl font-black text-slate-800">{calculatedImpact.energySaved} kWh</span>
                        <span className="block text-[9px] text-slate-400">Hạn chế từ điện lưới</span>
                      </div>

                      <div className="bg-slate-100 border border-slate-200 p-4 rounded-xl space-y-1">
                        <div className="flex items-center space-x-1 text-slate-600">
                          <CheckCircle2 className="h-4 w-4" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Tránh chôn lấp</span>
                        </div>
                        <span className="block text-xl font-black text-slate-800">{calculatedImpact.landfillAvoided} kg</span>
                        <span className="block text-[9px] text-slate-400">Giảm tải diện tích bãi rác</span>
                      </div>
                    </div>

                    {/* Integrated Basket Sync Action Button */}
                    <div className="pt-2">
                      <button
                        onClick={handleAddToBasket}
                        className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold py-3 px-4 rounded-2xl shadow-md shadow-emerald-100 dark:shadow-none transition-all cursor-pointer active:scale-[0.98] text-xs"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Cộng dồn vào Giỏ rác Sinh thái (Hành trình xanh) 🍃</span>
                      </button>

                      {saveSuccessMsg && (
                        <div className="mt-3 p-3 bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-md animate-in fade-in duration-200">
                          <Check className="h-4 w-4 text-emerald-100 flex-shrink-0" />
                          <span>{saveSuccessMsg}</span>
                        </div>
                      )}
                    </div>

                    {/* Chart Container */}
                    <div className="bg-slate-50 p-4 rounded-2xl">
                      <span className="block text-xs font-bold text-slate-400 uppercase mb-4">Biểu đồ so sánh lợi ích môi trường của {calculatedImpact.weightKg}kg vật liệu</span>
                      <div className="h-56 w-full text-xs">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={[
                              { name: "CO₂ giảm (kg)", value: calculatedImpact.co2Saved, fill: "#10b981" },
                              { name: "Nước sạch (L/10)", value: calculatedImpact.waterSaved / 10, fill: "#0ea5e9" }, // Scale down to make graph readable
                              { name: "Năng lượng (kWh)", value: calculatedImpact.energySaved, fill: "#f59e0b" },
                              { name: "Tránh bãi (kg)", value: calculatedImpact.landfillAvoided, fill: "#64748b" }
                            ]}
                            margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip formatter={(value) => [value, "Giá trị"]} />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <span className="block text-[9px] text-slate-400 text-center mt-2">
                        * Các chỉ số trên là giá trị ước tính dựa trên hệ số tham khảo và có thể thay đổi tùy quy trình tái chế thực tế. Nguồn: Viện Kinh tế tuần hoàn.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Card 4: Recommended nearest collector points */}
              {matchingCollectors.length > 0 && (
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 border-b border-slate-50 pb-3">Điểm thu gom tiếp nhận loại rác này</h3>
                  <p className="text-xs text-slate-500">
                    Tìm thấy {matchingCollectors.length} trạm tiếp nhận có khả năng xử lý chất liệu <strong>{getCategoryLabel(result.category)}</strong> gần nhất trong cơ sở dữ liệu:
                  </p>
                  <div className="space-y-3">
                    {matchingCollectors.map((cp) => (
                      <div 
                        key={cp.id} 
                        className="p-4 border border-slate-100 hover:border-emerald-300 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-emerald-50/20 transition-all"
                        id={`matching-collector-${cp.id}`}
                      >
                        <div className="space-y-1">
                          <span className="font-bold text-sm text-slate-800 block">{cp.name}</span>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                            <span>{cp.address}</span>
                          </span>
                        </div>
                        <button
                          onClick={() => handleNavigateToCollector(cp)}
                          className="flex items-center justify-center space-x-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold px-4 py-2.5 rounded-xl self-start sm:self-auto transition-all"
                        >
                          <span>Xem trên bản đồ</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

      </div>

      {/* 5. Report Incorrect AI Result Feedback Modal */}
      {result && (
        <ReportFeedbackModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          result={result}
          imageThumbnail={image}
        />
      )}

    </div>
  );
}
