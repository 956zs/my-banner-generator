"use client";
// @ts-ignore
import GIF from "gif.js";
import React, { useState, useRef, useEffect } from "react";
import {
  Palette,
  Type,
  Sparkles,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import DownloadOptions from "./DownloadOptions";
import ImageCropper from "./ImageCropper";

interface BannerConfig {
  projectName: string;
  subtitle: string;
  primaryColor: string;
  secondaryColor: string;
  bgStyle: string;
  customBg: string | null;
  useCustomBg: boolean;
  // Text customizations
  titleFontFamily: string;
  titleFontSize: number;
  titleColor: string;
  subtitleFontFamily: string;
  subtitleFontSize: number;
  subtitleColor: string;
  googleFontUrl: string;
}

const sizePresets = [
  { name: "GitHub Banner", width: 1200, height: 300, format: "github" },
  { name: "Facebook Cover", width: 1200, height: 630, format: "facebook" },
  { name: "Twitter Header", width: 1500, height: 500, format: "twitter" },
  { name: "LinkedIn Cover", width: 1584, height: 396, format: "linkedin" },
  { name: "Desktop HD", width: 1920, height: 1080, format: "desktop" },
  { name: "Web Header", width: 1920, height: 400, format: "web-header" },
  { name: "Blog Cover", width: 800, height: 400, format: "blog" },
  { name: "YouTube Thumbnail", width: 1280, height: 720, format: "youtube" },
  { name: "Square", width: 1080, height: 1080, format: "square" },
];

const BannerGenerator = () => {
  const [config, setConfig] = useState<BannerConfig>({
    projectName: "Message Counter",
    subtitle: "Discord Bot",
    primaryColor: "#7C3AED",
    secondaryColor: "#EC4899",
    bgStyle: "gradient",
    customBg: null,
    useCustomBg: false,
    // Text customizations
    titleFontFamily: "Arial, sans-serif",
    titleFontSize: 60,
    titleColor: "#FFFFFF",
    subtitleFontFamily: "Arial, sans-serif",
    subtitleFontSize: 30,
    subtitleColor: "#A1A1AA",
    googleFontUrl: "",
  });

  const [selectedSize, setSelectedSize] = useState(sizePresets[0]);

  const bannerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [croppingImage, setCroppingImage] = useState<string | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === "string") {
          setCroppingImage(e.target.result);
        }
      };
      reader.readAsDataURL(file);
      // Reset the input value to allow re-uploading the same file
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleCropComplete = (croppedImage: string) => {
    setConfig((prev) => ({
      ...prev,
      customBg: croppedImage,
      useCustomBg: true,
    }));
    setCroppingImage(null);
  };

  const handleCropCancel = () => {
    setCroppingImage(null);
  };

  useEffect(() => {
    if (config.googleFontUrl) {
      const link = document.createElement("link");
      link.href = config.googleFontUrl;
      link.rel = "stylesheet";
      document.head.appendChild(link);

      // Auto-detect font family from URL
      try {
        const url = new URL(config.googleFontUrl);
        const families = url.searchParams.getAll("family");
        if (families.length > 0) {
          const firstFont = families[0].split(":")[0]; // Get the first font name
          setConfig((prev) => ({
            ...prev,
            titleFontFamily: firstFont,
            subtitleFontFamily: firstFont,
          }));
        }
      } catch (error) {
        console.error("Invalid Google Font URL");
      }

      return () => {
        document.head.removeChild(link);
      };
    }
  }, [config.googleFontUrl]);

  const gradientStyles: { [key: string]: string } = {
    gradient:
      "linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #7c3aed 100%)",
    cosmic:
      "linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 20%, #16213e 40%, #ec4899 80%, #f59e0b 100%)",
    purple:
      "linear-gradient(135deg, #1e1b4b 0%, #312e81 25%, #6366f1 50%, #8b5cf6 75%, #ec4899 100%)",
    dark: "linear-gradient(135deg, #111111 0%, #1f2937 25%, #374151 50%, #4b5563 75%, #6b7280 100%)",
  };

  const roundRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  const downloadImage = async (
    width = 1200,
    height = 300,
    format = "github"
  ) => {
    await document.fonts.load(
      `bold ${config.titleFontSize}px ${config.titleFontFamily}`
    );
    await document.fonts.load(
      `${config.subtitleFontSize}px ${config.subtitleFontFamily}`
    );

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    // Add rounded corners
    const radius = 20;
    roundRect(ctx, 0, 0, canvas.width, canvas.height, radius);
    ctx.clip();

    // Background
    if (config.useCustomBg && config.customBg) {
      const img = new Image();
      img.onload = () => {
        // The image is already cropped, so just draw it.
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        drawContent(ctx, canvas, width, height);
        downloadCanvas(canvas, format);
      };
      img.src = config.customBg;
    } else {
      // Create gradient background
      const gradient = ctx.createLinearGradient(
        0,
        0,
        canvas.width,
        canvas.height
      );
      gradient.addColorStop(0, "#1a1a2e");
      gradient.addColorStop(0.25, "#16213e");
      gradient.addColorStop(0.5, "#0f3460");
      gradient.addColorStop(0.75, "#533483");
      gradient.addColorStop(1, config.primaryColor);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add noise texture
      for (let i = 0; i < 1000; i++) {
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
        ctx.fillRect(
          Math.random() * canvas.width,
          Math.random() * canvas.height,
          1,
          1
        );
      }

      // Add geometric shapes
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = config.secondaryColor;
      for (let i = 0; i < 20; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = Math.random() * 100 + 20;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      drawContent(ctx, canvas, width, height);
      downloadCanvas(canvas, format);
    }
  };

  const downloadGif = async (width = 1200, height = 300, format = "github") => {
    await document.fonts.load(
      `bold ${config.titleFontSize}px ${config.titleFontFamily}`
    );
    await document.fonts.load(
      `${config.subtitleFontSize}px ${config.subtitleFontFamily}`
    );

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    const gif = new GIF({
      workers: 2,
      quality: 10,
      width: canvas.width,
      height: canvas.height,
      workerPath: "/gif.worker.js",
    });

    const frames = 60; // 2 seconds at 30fps
    const radius = 20;

    for (let i = 0; i < frames; i++) {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Clip to rounded rectangle
      roundRect(ctx, 0, 0, canvas.width, canvas.height, radius);
      ctx.save();
      ctx.clip();

      // Draw animated background
      const time = i / frames; // 0 to 1
      const gradientAngle = time * 2 * Math.PI;
      const startX = canvas.width * 0.5 * (1 + Math.cos(gradientAngle));
      const startY = canvas.height * 0.5 * (1 + Math.sin(gradientAngle));
      const endX = canvas.width - startX;
      const endY = canvas.height - startY;

      const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
      gradient.addColorStop(0, "#1a1a2e");
      gradient.addColorStop(0.25, "#16213e");
      gradient.addColorStop(0.5, "#0f3460");
      gradient.addColorStop(0.75, "#533483");
      gradient.addColorStop(1, config.primaryColor);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw content
      drawContent(ctx, canvas, width, height);

      // Restore context to remove clipping path for the next frame
      ctx.restore();

      // Add frame to GIF
      gif.addFrame(ctx, { copy: true, delay: 1000 / 30 });
    }

    gif.on("finished", (blob: Blob) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `banner-${format}-${width}x${height}.gif`;
      link.click();
    });

    gif.render();
  };

  const drawContent = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    width: number,
    height: number
  ) => {
    // Use configured font sizes
    const titleSize = config.titleFontSize;
    const subtitleSize = config.subtitleFontSize;

    // Add main text
    ctx.save();
    ctx.font = `bold ${titleSize}px ${config.titleFontFamily}`;
    ctx.fillStyle = config.titleColor;
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText(config.projectName, canvas.width / 2, canvas.height / 2 - 10);
    ctx.restore();

    // Add subtitle
    ctx.save();
    ctx.font = `${subtitleSize}px ${config.subtitleFontFamily}`;
    ctx.fillStyle = config.subtitleColor;
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    ctx.fillText(config.subtitle, canvas.width / 2, canvas.height / 2 + 40);
    ctx.restore();
  };

  const downloadCanvas = (canvas: HTMLCanvasElement, format: string) => {
    const link = document.createElement("a");
    link.download = `banner-${format}-${canvas.width}x${canvas.height}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      {croppingImage && (
        <ImageCropper
          imageSrc={croppingImage}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspect={selectedSize.width / selectedSize.height}
        />
      )}
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 text-center">
          Banner Generator
        </h1>

        {/* Live Preview */}
        <div className="mb-8">
          <div
            className="relative w-full rounded-xl overflow-hidden shadow-2xl"
            style={{
              paddingBottom: `${
                (selectedSize.height / selectedSize.width) * 100
              }%`,
            }}
          >
            <div
              ref={bannerRef}
              className="absolute inset-0"
              style={{
                background:
                  config.useCustomBg && config.customBg
                    ? `url(${config.customBg}) center/cover no-repeat`
                    : gradientStyles[config.bgStyle],
                backgroundSize: config.useCustomBg ? "cover" : "400% 400%",
                animation: config.useCustomBg
                  ? "none"
                  : "gradientShift 8s ease infinite",
              }}
            >
              {/* Animated background elements - only show if not using custom bg */}
              {!config.useCustomBg && (
                <div className="absolute inset-0 opacity-20">
                  {[...Array(15)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute rounded-full blur-sm animate-pulse"
                      style={{
                        background:
                          i % 2 === 0
                            ? config.primaryColor
                            : config.secondaryColor,
                        width: Math.random() * 100 + 20 + "px",
                        height: Math.random() * 100 + 20 + "px",
                        left: Math.random() * 100 + "%",
                        top: Math.random() * 100 + "%",
                        animationDelay: Math.random() * 2 + "s",
                        opacity: Math.random() * 0.3 + 0.1,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Noise texture overlay - only show if not using custom bg */}
              {!config.useCustomBg && (
                <div
                  className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.4'/%3E%3C/svg%3E")`,
                  }}
                />
              )}

              {/* Content */}
              <div className="relative z-10 flex flex-col items-center justify-center h-full px-8">
                <h2
                  className="text-5xl font-bold text-white mb-2 text-center leading-tight"
                  style={{
                    textShadow:
                      "2px 2px 4px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.5)",
                    filter: "drop-shadow(2px 2px 4px rgba(0,0,0,0.8))",
                    fontFamily: config.titleFontFamily,
                    fontSize: `${config.titleFontSize}px`,
                    color: config.titleColor,
                  }}
                >
                  {config.projectName}
                </h2>
                <p
                  className="text-xl text-gray-300 font-medium tracking-wide"
                  style={{
                    textShadow: "1px 1px 2px rgba(0,0,0,0.8)",
                    filter: "drop-shadow(1px 1px 2px rgba(0,0,0,0.8))",
                    fontFamily: config.subtitleFontFamily,
                    fontSize: `${config.subtitleFontSize}px`,
                    color: config.subtitleColor,
                  }}
                >
                  {config.subtitle}
                </p>

                {/* Decorative elements */}
                <div className="flex space-x-2 mt-4">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="w-2 h-2 rounded-full animate-pulse"
                      style={{
                        backgroundColor: config.secondaryColor,
                        animationDelay: i * 0.2 + "s",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Corner decorations */}
            <div className="absolute top-4 right-4 opacity-30">
              <Sparkles size={24} color={config.secondaryColor} />
            </div>
            <div className="absolute bottom-4 left-4 opacity-20">
              <div
                className="w-16 h-16 rounded-full border-2 animate-spin"
                style={{
                  borderColor: config.primaryColor,
                  borderTopColor: "transparent",
                }}
              />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Background Upload */}
          <div className="bg-gray-800 p-6 rounded-xl">
            <div className="flex items-center mb-3">
              <Upload className="mr-2" size={20} color="#10B981" />
              <h3 className="text-white font-semibold">背景圖片</h3>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="space-y-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
              >
                <ImageIcon className="mr-2" size={16} />
                上傳背景圖片
              </button>
              {config.useCustomBg && (
                <button
                  onClick={() => {
                    setConfig({
                      ...config,
                      useCustomBg: false,
                      customBg: null,
                    });
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  移除自訂背景
                </button>
              )}
            </div>
          </div>
          {/* Project Name */}
          <div className="bg-gray-800 p-6 rounded-xl">
            <div className="flex items-center mb-3">
              <Type className="mr-2" size={20} color="#7C3AED" />
              <h3 className="text-white font-semibold">Project Name</h3>
            </div>
            <input
              type="text"
              value={config.projectName}
              onChange={(e) =>
                setConfig({ ...config, projectName: e.target.value })
              }
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter project name"
            />
          </div>

          {/* Subtitle */}
          <div className="bg-gray-800 p-6 rounded-xl">
            <div className="flex items-center mb-3">
              <Type className="mr-2" size={20} color="#EC4899" />
              <h3 className="text-white font-semibold">Subtitle</h3>
            </div>
            <input
              type="text"
              value={config.subtitle}
              onChange={(e) =>
                setConfig({ ...config, subtitle: e.target.value })
              }
              className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              placeholder="Enter subtitle"
            />
          </div>

          {/* Background Style - only show if not using custom bg */}
          {!config.useCustomBg && (
            <div className="bg-gray-800 p-6 rounded-xl">
              <div className="flex items-center mb-3">
                <Palette className="mr-2" size={20} color="#F59E0B" />
                <h3 className="text-white font-semibold">Background</h3>
              </div>
              <select
                value={config.bgStyle}
                onChange={(e) =>
                  setConfig({ ...config, bgStyle: e.target.value })
                }
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option value="gradient">深紫漸變</option>
                <option value="cosmic">宇宙風格</option>
                <option value="purple">紫色系</option>
                <option value="dark">深色系</option>
              </select>
            </div>
          )}

          {/* Primary Color - only show if not using custom bg */}
          {!config.useCustomBg && (
            <div className="bg-gray-800 p-6 rounded-xl">
              <div className="flex items-center mb-3">
                <div
                  className="w-5 h-5 rounded-full mr-2"
                  style={{ backgroundColor: config.primaryColor }}
                />
                <h3 className="text-white font-semibold">Primary Color</h3>
              </div>
              <input
                type="color"
                value={config.primaryColor}
                onChange={(e) =>
                  setConfig({ ...config, primaryColor: e.target.value })
                }
                className="w-full h-10 bg-gray-700 rounded-lg cursor-pointer"
              />
            </div>
          )}

          {/* Secondary Color - only show if not using custom bg */}
          {!config.useCustomBg && (
            <div className="bg-gray-800 p-6 rounded-xl">
              <div className="flex items-center mb-3">
                <div
                  className="w-5 h-5 rounded-full mr-2"
                  style={{ backgroundColor: config.secondaryColor }}
                />
                <h3 className="text-white font-semibold">Secondary Color</h3>
              </div>
              <input
                type="color"
                value={config.secondaryColor}
                onChange={(e) =>
                  setConfig({ ...config, secondaryColor: e.target.value })
                }
                className="w-full h-10 bg-gray-700 rounded-lg cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Text Customization */}
        <div className="bg-gray-800 p-6 rounded-xl col-span-1 md:col-span-2 lg:col-span-3 mb-8">
          <div className="flex items-center mb-4">
            <Type className="mr-2" size={20} color="#10B981" />
            <h3 className="text-white font-semibold text-lg">文字自訂</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Google Font URL */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Google Fonts URL
              </label>
              <input
                type="text"
                value={config.googleFontUrl}
                onChange={(e) =>
                  setConfig({ ...config, googleFontUrl: e.target.value })
                }
                className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g. https://fonts.googleapis.com/css2?family=Roboto&display=swap"
              />
            </div>
            <div></div> {/* Spacer */}
            {/* Title Customization */}
            <div className="space-y-4">
              <h4 className="text-md font-semibold text-white">標題</h4>
              <div className="flex items-center space-x-4">
                <input
                  type="text"
                  value={config.titleFontFamily}
                  onChange={(e) =>
                    setConfig({ ...config, titleFontFamily: e.target.value })
                  }
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                  placeholder="Font Family"
                />
                <input
                  type="number"
                  value={config.titleFontSize}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      titleFontSize: parseInt(e.target.value),
                    })
                  }
                  className="w-24 bg-gray-700 text-white px-4 py-2 rounded-lg"
                  placeholder="Size"
                />
                <input
                  type="color"
                  value={config.titleColor}
                  onChange={(e) =>
                    setConfig({ ...config, titleColor: e.target.value })
                  }
                  className="w-12 h-10 bg-gray-700 rounded-lg cursor-pointer"
                />
              </div>
            </div>
            {/* Subtitle Customization */}
            <div className="space-y-4">
              <h4 className="text-md font-semibold text-white">副標題</h4>
              <div className="flex items-center space-x-4">
                <input
                  type="text"
                  value={config.subtitleFontFamily}
                  onChange={(e) =>
                    setConfig({ ...config, subtitleFontFamily: e.target.value })
                  }
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg"
                  placeholder="Font Family"
                />
                <input
                  type="number"
                  value={config.subtitleFontSize}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      subtitleFontSize: parseInt(e.target.value),
                    })
                  }
                  className="w-24 bg-gray-700 text-white px-4 py-2 rounded-lg"
                  placeholder="Size"
                />
                <input
                  type="color"
                  value={config.subtitleColor}
                  onChange={(e) =>
                    setConfig({ ...config, subtitleColor: e.target.value })
                  }
                  className="w-12 h-10 bg-gray-700 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Download Buttons */}
        <DownloadOptions
          downloadImage={() =>
            downloadImage(
              selectedSize.width,
              selectedSize.height,
              selectedSize.format
            )
          }
          downloadGif={() =>
            downloadGif(
              selectedSize.width,
              selectedSize.height,
              selectedSize.format
            )
          }
          sizePresets={sizePresets}
          selectedSize={selectedSize}
          setSelectedSize={setSelectedSize}
        />

        <style jsx>{`
          @keyframes gradientShift {
            0%,
            100% {
              background-position: 0% 50%;
            }
            50% {
              background-position: 100% 50%;
            }
          }
        `}</style>
      </div>
    </div>
  );
};

export default BannerGenerator;
