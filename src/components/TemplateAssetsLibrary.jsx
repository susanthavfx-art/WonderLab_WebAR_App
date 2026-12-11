import React, { useState } from "react";
import { ArrowUpRight, Plus, Search, Sparkles } from "lucide-react";
import AssetImage from "./AssetImage";
import { CARD_CATEGORIES, cardCategory, stickerId } from "../lib/card-catalog";
import { findShape } from "../lib/shapes";

export default function TemplateAssetsLibrary({
  categoryId,
  onAdd,
  count = 0,
}) {
  const [search, setSearch] = useState("");
  const category = cardCategory(categoryId);
  const items = category
    ? [
        ...category.models.map((id) => ({
          id,
          name: findShape(id)?.name,
          kind: "3D model",
        })),
        {
          id: stickerId(category.id),
          name: `${category.title.replace(/ cards$/, "")} badge`,
          kind: "PNG sticker",
        },
      ].filter((item) =>
        item.name?.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : [];
  return (
    <div className="library-scroll shapes-library template-assets-library">
      {category ? (
        <>
          <div
            className="template-library-context"
            style={{
              background: `linear-gradient(135deg, ${category.colors.join(", ")})`,
            }}
          >
            <span className="template-context-icon">{category.icon}</span>
            <div>
              <small>WEB AR CARDS</small>
              <strong>{category.title}</strong>
            </div>
          </div>
          <p className="template-library-note">
            Only assets for this card theme are shown. Tap a 3D model or a PNG
            sticker to add it to the current scene.
          </p>
          <a
            className="template-change-link"
            href="#page=card-categories&mode=existing"
          >
            Change card category <ArrowUpRight size={13} />
          </a>
          <label className="search-field shapes-search">
            <Search size={16} />
            <input
              aria-label="Search template assets"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find a model or PNG…"
            />
          </label>
          <div className="library-section-label">
            <span>THEME ASSETS</span>
            <span>{items.length} available</span>
          </div>
          <div className="asset-grid">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                className="asset-card shape-card"
                onClick={() => onAdd(item.id)}
                aria-label={`Add ${item.name} to the scene`}
              >
                <span className="asset-art">
                  <AssetImage assetId={item.id} alt="" draggable={false} />
                  <span className="asset-add">
                    <Plus size={12} />
                  </span>
                </span>
                <span className="asset-card-copy">
                  <strong>{item.name}</strong>
                  <span>{item.kind}</span>
                </span>
              </button>
            ))}
          </div>
          {!items.length && (
            <p className="template-library-note">
              No assets match that search. Try another name.
            </p>
          )}
          <div className="library-bottom-note">
            <Sparkles size={15} />
            <span>
              {count} object{count === 1 ? "" : "s"} in this scene. PNG stickers
              and models stay with this card.
            </span>
          </div>
        </>
      ) : (
        <div className="template-library-empty">
          <Sparkles size={24} />
          <h3>Choose a card template</h3>
          <p>
            Pick a Web AR Cards category on the Templates page to see its
            matching models and PNG stickers here. Existing scenes stay
            unchanged.
          </p>
          <a className="button primary full" href="#page=card-categories">
            Explore card categories <ArrowUpRight size={15} />
          </a>
          {CARD_CATEGORIES.length > 0 && (
            <small>{CARD_CATEGORIES.length} card themes available</small>
          )}
        </div>
      )}
    </div>
  );
}
