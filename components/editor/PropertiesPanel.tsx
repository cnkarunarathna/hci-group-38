"use client";

import React, { useState, useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2, Box, RotateCcw } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { toProxiedUrl } from "@/utils";

// A complete texture set that can be applied to any polyhaven model.
interface MaterialPreset {
  slug: string;
  label: string;
  textures: {
    diffuse?: string;
    normal?: string;
    arm?: string;
  };
}

function classifyTexture(
  name: string,
  uri: string,
): "diffuse" | "normal" | "arm" | "other" {
  const s = (name + uri).toLowerCase();
  if (s.includes("diff")) return "diffuse";
  if (s.includes("nor") || s.includes("normal")) return "normal";
  if (s.includes("arm") || s.includes("roughness") || s.includes("metallic"))
    return "arm";
  return "other";
}

export const PropertiesPanel = () => {
  const {
    activeItem,
    furnitureLayout,
    updateFurniture,
    removeFurniture,
    setActiveItem,
  } = useStore();

  const item = furnitureLayout.find((f) => f.id === activeItem);

  // Fetch the full material preset library (one entry per polyhaven model) the first
  // time ANY textured model is selected in this panel instance.
  const [materialPresets, setMaterialPresets] = useState<MaterialPreset[]>([]);
  const [presetsLoading, setPresetsLoading] = useState(false);
  const presetsLoadedRef = useRef(false);

  useEffect(() => {
    if (!item?.textured || presetsLoadedRef.current) return;
    presetsLoadedRef.current = true;
    setPresetsLoading(true);

    fetch("/api/furniture?available=true")
      .then((r) => r.json())
      .then(
        async (
          allModels: Array<{
            file: string;
            label: string;
            modelPath?: string;
            textured?: boolean;
          }>,
        ) => {
          const texturedModels = allModels.filter(
            (m) => m.textured && m.modelPath,
          );

          const presets = await Promise.all(
            texturedModels.map(async (m) => {
              const proxied = toProxiedUrl(m.modelPath!);
              const baseUrl = proxied.substring(
                0,
                proxied.lastIndexOf("/") + 1,
              );
              try {
                const gltf = await fetch(proxied).then((r) => r.json());
                const images: { uri?: string; name?: string }[] =
                  gltf.images ?? [];
                const textures: MaterialPreset["textures"] = {};
                for (const img of images) {
                  if (!img.uri) continue;
                  const type = classifyTexture(img.name ?? "", img.uri);
                  const url = baseUrl + img.uri;
                  if (type === "diffuse" && !textures.diffuse)
                    textures.diffuse = url;
                  else if (type === "normal" && !textures.normal)
                    textures.normal = url;
                  else if (type === "arm" && !textures.arm) textures.arm = url;
                }
                return {
                  slug: m.file,
                  label: m.label,
                  textures,
                } as MaterialPreset;
              } catch {
                return null;
              }
            }),
          );

          setMaterialPresets(presets.filter(Boolean) as MaterialPreset[]);
        },
      )
      .catch(console.error)
      .finally(() => setPresetsLoading(false));
  }, [item?.textured]);

  if (!item) {
    return (
      <div className="p-6 border border-slate-200/50 rounded-xl bg-white/40 backdrop-blur shadow-sm text-center flex flex-col items-center justify-center min-h-40">
        <div className="w-10 h-10 rounded-full bg-slate-100/80 flex items-center justify-center mb-3 text-slate-400 shadow-inner border border-slate-200/50">
          <Box className="w-5 h-5" />
        </div>
        <p className="text-sm font-medium text-slate-500">Select an item</p>
        <p className="text-xs text-slate-400 mt-1">
          Click on furniture to view properties
        </p>
      </div>
    );
  }

  return (
    <div className="p-5 border border-slate-200/60 rounded-xl bg-white/70 backdrop-blur-md shadow-sm space-y-5">
      <div className="flex justify-between items-center border-b border-slate-200/50 pb-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          {item.type} Properties
        </h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          onClick={() => {
            removeFurniture(item.id);
            setActiveItem(null);
          }}
          title="Delete Item"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="x-pos"
            className="text-xs font-semibold text-slate-500"
          >
            Position X
          </Label>
          <Input
            id="x-pos"
            type="number"
            value={Math.round(item.x)}
            onChange={(e) =>
              updateFurniture(item.id, { x: Number(e.target.value) })
            }
            className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor="y-pos"
            className="text-xs font-semibold text-slate-500"
          >
            Position Y
          </Label>
          <Input
            id="y-pos"
            type="number"
            value={Math.round(item.y)}
            onChange={(e) =>
              updateFurniture(item.id, { y: Number(e.target.value) })
            }
            className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5 col-span-2">
          <div className="flex justify-between items-center mb-1">
            <Label
              htmlFor="rotation"
              className="text-xs font-semibold text-slate-500"
            >
              Rotation ({Math.round(item.rotation)}°)
            </Label>
            <Input
              id="rotation"
              type="number"
              value={Math.round(item.rotation)}
              onChange={(e) =>
                updateFurniture(item.id, { rotation: Number(e.target.value) })
              }
              className="h-7 w-16 text-xs rounded border-slate-200 shadow-inner px-2 py-1"
            />
          </div>
          <Slider
            value={[item.rotation]}
            min={0}
            max={360}
            step={1}
            onValueChange={(vals) =>
              updateFurniture(item.id, { rotation: vals[0] })
            }
            className="py-1"
          />
        </div>

        <div className="space-y-1.5 col-span-2">
          <Label
            htmlFor="scale"
            className="text-xs font-semibold text-slate-500"
          >
            Scale
          </Label>
          <Input
            id="scale"
            type="number"
            step="0.1"
            value={item.scale}
            onChange={(e) =>
              updateFurniture(item.id, { scale: Number(e.target.value) })
            }
            className="h-9 rounded-lg bg-white/50 border-slate-200 shadow-inner text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {!item.textured ? (
          <div className="space-y-1.5">
            <Label
              htmlFor="item-color"
              className="text-xs font-semibold text-slate-500"
            >
              Color
            </Label>
            <div className="flex items-center gap-2 bg-white/50 border border-slate-200 rounded-lg p-1 shadow-inner h-9">
              <input
                id="item-color"
                type="color"
                value={item.color || "#ffffff"}
                onChange={(e) =>
                  updateFurniture(item.id, { color: e.target.value })
                }
                aria-label="Furniture item colour"
                title="Pick item colour"
                className="w-6 h-6 rounded cursor-pointer border-0 p-0 bg-transparent"
              />
              <span className="text-xs text-slate-600 font-medium uppercase font-mono">
                {item.color}
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <Label
              htmlFor="item-tint"
              className="text-xs font-semibold text-slate-500"
            >
              Tint
            </Label>
            <div className="flex items-center gap-2 bg-white/50 border border-slate-200 rounded-lg p-1 shadow-inner h-9">
              <input
                id="item-tint"
                type="color"
                value={item.color || "#ffffff"}
                onChange={(e) =>
                  updateFurniture(item.id, { color: e.target.value })
                }
                aria-label="Texture tint colour"
                title="Tint colour multiplied over PBR diffuse texture"
                className="w-6 h-6 rounded cursor-pointer border-0 p-0 bg-transparent"
              />
              <span className="text-xs text-slate-600 font-medium uppercase font-mono flex-1 truncate">
                {item.color}
              </span>
              {item.color !== "#ffffff" && (
                <button
                  onClick={() => updateFurniture(item.id, { color: "#ffffff" })}
                  title="Reset tint to white (no tint)"
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
            <p className="text-[10px] text-slate-400 italic leading-tight">
              Multiplied over PBR diffuse · white = no tint
            </p>
          </div>
        )}

        <div className="space-y-1.5">
          <Label
            htmlFor="itemShading"
            className="text-xs font-semibold text-slate-500"
          >
            Shading
          </Label>
          <select
            id="itemShading"
            value={item.shading || "standard"}
            onChange={(e) =>
              updateFurniture(item.id, {
                shading: e.target.value as "standard" | "flat" | "wireframe",
              })
            }
            aria-label="Furniture item shading mode"
            title="Pick shading mode"
            className="flex h-9 w-full items-center justify-between rounded-lg border border-slate-200 bg-white/50 px-3 py-2 text-xs font-medium text-slate-700 shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <option value="standard">Standard</option>
            <option value="flat">Flat</option>
            <option value="wireframe">Wire</option>
          </select>
        </div>
      </div>
      {/* Material Presets section — shown only for PBR/textured models */}
      {item.textured && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <Label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Material Presets
            </Label>
            <div className="flex items-center gap-2">
              {presetsLoading && (
                <span className="text-[10px] text-slate-400 animate-pulse">
                  Loading…
                </span>
              )}
              {item.texturePresetSlug && (
                <button
                  onClick={() =>
                    updateFurniture(item.id, {
                      overrideTextures: {},
                      texturePresetSlug: undefined,
                    })
                  }
                  title="Reset to the model's original textures"
                  className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {!presetsLoading && materialPresets.length === 0 && (
            <p className="text-xs text-slate-400 italic">
              No material presets available.
            </p>
          )}

          {materialPresets.length > 0 && (
            <>
              <p className="text-[10px] text-slate-400 leading-tight">
                Click a preset to apply its textures to this model.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {materialPresets.map((preset) => {
                  const isSelected = item.texturePresetSlug === preset.slug;
                  return (
                    <button
                      key={preset.slug}
                      type="button"
                      title={`Apply material from: ${preset.label}`}
                      onClick={() =>
                        updateFurniture(item.id, {
                          overrideTextures: preset.textures,
                          texturePresetSlug: preset.slug,
                        })
                      }
                      className={`flex flex-col items-center gap-1 rounded-lg p-0.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
                        isSelected
                          ? "ring-2 ring-blue-500 ring-offset-1"
                          : "hover:ring-2 hover:ring-slate-300 hover:ring-offset-1"
                      }`}
                    >
                      {preset.textures.diffuse ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={preset.textures.diffuse}
                          alt={preset.label}
                          loading="lazy"
                          className="w-full aspect-square object-cover rounded-md border border-slate-200 shadow-sm bg-slate-100"
                        />
                      ) : (
                        <div className="w-full aspect-square rounded-md bg-slate-200 flex items-center justify-center">
                          <span className="text-slate-400 text-[10px]">
                            No preview
                          </span>
                        </div>
                      )}
                      <span
                        className={`text-[10px] font-medium px-1 text-center leading-tight line-clamp-2 ${
                          isSelected ? "text-blue-600" : "text-slate-600"
                        }`}
                      >
                        {preset.label}
                        {isSelected && " ✓"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
