"use client";
import React from "react";
import { Download } from "lucide-react";

interface SizePreset {
  name: string;
  width: number;
  height: number;
  format: string;
}

interface DownloadOptionsProps {
  downloadImage: () => void;
  downloadGif: () => void;
  sizePresets: SizePreset[];
  selectedSize: SizePreset;
  setSelectedSize: (size: SizePreset) => void;
}

const DownloadOptions: React.FC<DownloadOptionsProps> = ({
  downloadImage,
  downloadGif,
  sizePresets,
  selectedSize,
  setSelectedSize,
}) => {
  return (
    <div className="space-y-6">
      {/* Primary Download */}
      <div className="text-center">
        <button
          onClick={downloadImage}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center mx-auto"
        >
          <Download className="mr-2" size={20} />
          下載 PNG Banner ({selectedSize.width}x{selectedSize.height})
        </button>
        <button
          onClick={downloadGif}
          className="mt-4 bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center mx-auto"
        >
          <Download className="mr-2" size={20} />
          下載 GIF Banner ({selectedSize.width}x{selectedSize.height})
        </button>
        <p className="text-gray-400 mt-2 text-sm">
          目前選擇的尺寸: {selectedSize.name}
        </p>
      </div>

      {/* Size Demo Options */}
      <div className="bg-gray-800 p-6 rounded-xl">
        <div className="flex items-center mb-4">
          <Download className="mr-2" size={20} color="#3B82F6" />
          <h3 className="text-white font-semibold text-lg">選擇尺寸</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {sizePresets.map((preset) => (
            <button
              key={preset.format}
              onClick={() => setSelectedSize(preset)}
              className={`py-3 px-4 rounded-lg transition-colors text-sm ${
                selectedSize.format === preset.format
                  ? "bg-blue-600 text-white ring-2 ring-blue-400"
                  : "bg-gray-700 hover:bg-gray-600 text-gray-300"
              }`}
            >
              {preset.name}
              <div className="text-xs opacity-75">
                {preset.width}×{preset.height}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 p-4 bg-gray-700 rounded-lg">
          <p className="text-gray-300 text-sm">
            <strong>提示：</strong>
            所有尺寸都會根據畫布大小自動調整字體和元素比例，確保在不同尺寸下都有最佳的視覺效果。
          </p>
        </div>
      </div>
    </div>
  );
};

export default DownloadOptions;
