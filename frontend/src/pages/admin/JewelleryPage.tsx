import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Pencil, Trash2, Upload, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Papa from "papaparse";

interface JewelleryItem {
  id: string;
  name: string;
  category: string;
  metal_type: string;
  stone: string | null;
  reason: string | null;
  face_shape_match: string | null;
  skin_tone_match: string | null;
  age_group: string | null;
  gender: string | null;
  image_url: string | null;
  created_at: string;
}

const emptyForm = {
  name: "", category: "", metal_type: "", stone: "", reason: "",
  face_shape_match: "", skin_tone_match: "", age_group: "", gender: "", image_url: "",
};

const AdminJewelleryPage = () => {
  const [items, setItems] = useState<JewelleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const fetchItems = async () => {
    const { data } = await supabase.from("jewellery_items").select("*").order("created_at", { ascending: false });
    setItems((data as any) ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("jewellery-images").upload(path, file);
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    } else {
      const { data: urlData } = supabase.storage.from("jewellery-images").getPublicUrl(path);
      setForm(f => ({ ...f, image_url: urlData.publicUrl }));
    }
    setUploading(false);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.category || !form.metal_type) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    const payload = {
      name: form.name,
      category: form.category,
      metal_type: form.metal_type,
      stone: form.stone || null,
      reason: form.reason || null,
      face_shape_match: form.face_shape_match || null,
      skin_tone_match: form.skin_tone_match || null,
      age_group: form.age_group || null,
      gender: form.gender || null,
      image_url: form.image_url || null,
    };

    if (editing) {
      const { error } = await supabase.from("jewellery_items").update(payload).eq("id", editing);
      if (error) { toast({ title: "Update failed", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Item updated" });
    } else {
      const { error } = await supabase.from("jewellery_items").insert(payload);
      if (error) { toast({ title: "Insert failed", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Item added" });
    }
    setShowForm(false);
    setEditing(null);
    setForm(emptyForm);
    fetchItems();
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShowDropdown(false);
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data as any[];
        if (rows.length === 0) {
          toast({ title: "CSV is empty", variant: "destructive" });
          return;
        }

        const validRows = rows.filter(r => r.name && r.category && r.metal_type).map(r => ({
          name: r.name,
          category: r.category,
          metal_type: r.metal_type,
          face_shape_match: r.face_shape_match || null,
          skin_tone_match: r.skin_tone_match || null,
          age_group: r.age_group || null,
          gender: r.gender || null,
          image_url: r.image_url || null,
        }));

        if (validRows.length === 0) {
          toast({ title: "No valid rows found", description: "CSV must have name, category, and metal_type columns", variant: "destructive" });
          return;
        }

        setUploading(true);
        const { error } = await supabase.from("jewellery_items").insert(validRows);
        setUploading(false);

        if (error) {
          toast({ title: "CSV Upload Failed", description: error.message, variant: "destructive" });
        } else {
          toast({ title: "CSV Uploaded", description: `Successfully added ${validRows.length} items.` });
          fetchItems();
        }
      },
      error: (error: Error) => {
        toast({ title: "Error parsing CSV", description: error.message, variant: "destructive" });
      }
    });

    e.target.value = '';
  };

  const startEdit = (item: JewelleryItem) => {
    setForm({
      name: item.name, 
      category: item.category || "", 
      metal_type: item.metal_type || "",
      stone: item.stone || "",
      reason: item.reason || "",
      face_shape_match: item.face_shape_match || "", 
      skin_tone_match: item.skin_tone_match || "",
      age_group: item.age_group || "", 
      gender: item.gender || "", 
      image_url: item.image_url || "",
    });
    setEditing(item.id);
    setShowForm(true);
  };

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from("jewellery_items").delete().eq("id", id);
    if (!error) {
      setItems(prev => prev.filter(item => item.id !== id));
      toast({ title: "Item deleted" });
    } else {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 rounded-full border-4 border-gold/30 border-t-gold animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-gold font-medium text-sm tracking-widest uppercase mb-1">Inventory</p>
          <h1 className="font-display text-3xl font-bold text-foreground">Jewellery Management</h1>
        </div>
        <div className="relative">
          <button onClick={() => setShowDropdown(!showDropdown)} className="btn-gold text-sm py-2.5 px-5 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Item
          </button>
          
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-card border border-border shadow-premium rounded-xl overflow-hidden z-10 flex flex-col">
              <button 
                onClick={() => { setShowDropdown(false); setForm(emptyForm); setEditing(null); setShowForm(true); }} 
                className="text-left px-4 py-3 text-sm text-foreground hover:bg-muted transition-colors flex items-center gap-2 border-b border-border"
              >
                Add via Form
              </button>
              <label className="text-left px-4 py-3 text-sm text-foreground hover:bg-muted transition-colors cursor-pointer flex items-center gap-2">
                Upload via CSV
                <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-card rounded-2xl border border-border shadow-premium w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h3 className="font-display text-lg font-bold text-foreground">{editing ? "Edit" : "Add"} Jewellery</h3>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4">
              {[
                { key: "name", label: "Name *", placeholder: "Gold Ring" },
                { key: "category", label: "Category *", placeholder: "Ring, Necklace, Earring..." },
                { key: "metal_type", label: "Metal Type *", placeholder: "Gold, Silver, Platinum..." },
                { key: "stone", label: "Stone", placeholder: "Diamond, Emerald, Pearl..." },
                { key: "reason", label: "Matching Reason", placeholder: "Explain why this item is a good match..." },
                { key: "face_shape_match", label: "Suitable Face Shape", placeholder: "Oval, Round, Heart..." },
                { key: "skin_tone_match", label: "Suitable Skin Tone", placeholder: "Fair, Medium, Dark..." },
                { key: "age_group", label: "Age Group", placeholder: "18-25, 25-35, 35+..." },
                { key: "gender", label: "Gender", placeholder: "Male, Female, Unisex" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">{f.label}</label>
                  <input
                    value={(form as any)[f.key]}
                    onChange={(e) => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full text-sm bg-background border border-border rounded-xl px-4 py-2.5 outline-none focus:border-gold/60 transition-colors"
                  />
                </div>
              ))}

              {/* Image upload */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Image</label>
                {form.image_url ? (
                  <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-border">
                    <img src={form.image_url} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => setForm(f => ({ ...f, image_url: "" }))} className="absolute top-1 right-1 w-6 h-6 bg-foreground/60 rounded-full flex items-center justify-center">
                      <X className="w-3 h-3 text-background" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-muted-foreground hover:text-gold transition-colors">
                    <Upload className="w-4 h-4" />
                    {uploading ? "Uploading..." : "Upload Image"}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                  </label>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="flex-1 text-sm py-2.5 rounded-xl border border-border hover:bg-muted transition-colors">Cancel</button>
                <button onClick={handleSubmit} className="flex-1 btn-gold text-sm py-2.5">{editing ? "Update" : "Add"} Item</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Items Grid */}
      {items.length === 0 ? (
        <div className="premium-card p-12 text-center hover:translate-y-0">
          <p className="text-muted-foreground text-sm">No jewellery items yet. Add your first item.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map(item => (
            <div key={item.id} className="premium-card overflow-hidden hover:translate-y-0 group">
              <div className="aspect-square bg-muted/50 relative overflow-hidden">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>
                )}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => startEdit(item)} className="w-8 h-8 bg-card/90 rounded-lg border border-border flex items-center justify-center hover:bg-gold/10">
                    <Pencil className="w-3.5 h-3.5 text-foreground" />
                  </button>
                  <button onClick={() => deleteItem(item.id)} className="w-8 h-8 bg-card/90 rounded-lg border border-border flex items-center justify-center hover:bg-destructive/10">
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-display font-bold text-sm text-foreground mb-1">{item.name}</h3>
                <p className="text-xs text-muted-foreground mb-2">{item.category} · {item.metal_type}</p>
                <div className="flex flex-wrap gap-1">
                  {item.face_shape_match && <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold/10 text-gold-dark border border-gold/20">{item.face_shape_match}</span>}
                  {item.gender && <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">{item.gender}</span>}
                  {item.age_group && <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">{item.age_group}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminJewelleryPage;
