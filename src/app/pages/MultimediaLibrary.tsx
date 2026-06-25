import { useEffect, useMemo, useState } from "react";
import { Navbar } from "../components/Navbar";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import {
  Search, Filter, Video, Music, Image as ImageIcon,
  BookOpen, Play, Download, Heart, Star, X,
} from "lucide-react";
import { motion } from "motion/react";
import { assetUrl, getLibraryLessons, registerLessonView } from "../../services/api";

type LessonItem = {
  id: string;
  title: string;
  description?: string;
  type: 'video' | 'audio' | 'material' | 'image';
  category: string;
  durationLabel?: string;
  views?: number;
  thumbnailUrl?: string;
  youtubeId?: string;
  fileUrl?: string;
  fileName?: string;
  fileSizeLabel?: string;
};

const TAB_TYPE: Record<string, string | undefined> = {
  videos: 'video',
  audio: 'audio',
  materials: 'material',
  images: 'image',
};

export function MultimediaLibrary() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("videos");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [items, setItems] = useState<LessonItem[]>([]);
  const [stats, setStats] = useState({ all: 0, video: 0, audio: 0, material: 0, image: 0 });
  const [loading, setLoading] = useState(true);
  const [viewer, setViewer] = useState<LessonItem | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const type = TAB_TYPE[activeTab];
      const data = await getLibraryLessons({ type, q: searchQuery || undefined });
      setItems(data.items || []);
      setStats(data.stats || { all: 0, video: 0, audio: 0, material: 0, image: 0 });
    } catch (e) {
      console.error('Failed to load library', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [activeTab]);

  useEffect(() => {
    const t = setTimeout(() => load(), 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const categories = useMemo(() => [
    { key: 'all', name: 'Barchasi', count: stats.all },
    { key: 'video', name: 'Video darslar', count: stats.video },
    { key: 'audio', name: 'Audio materiallar', count: stats.audio },
    { key: 'material', name: 'Didaktik materiallar', count: stats.material },
  ], [stats]);

  const filteredItems = useMemo(() => {
    if (categoryFilter === 'all') return items;
    return items.filter((i) => i.type === categoryFilter);
  }, [items, categoryFilter]);

  const openItem = async (item: LessonItem) => {
    setViewer(item);
    try {
      await registerLessonView(item.id);
      setItems((prev) => prev.map((p) => p.id === item.id ? { ...p, views: (p.views || 0) + 1 } : p));
    } catch (e) {
      console.error(e);
    }
  };

  const thumb = (item: LessonItem) => {
    if (item.thumbnailUrl?.startsWith('http')) return item.thumbnailUrl;
    if (item.thumbnailUrl) return assetUrl(item.thumbnailUrl);
    return 'https://images.unsplash.com/photo-1758598738113-86c0f874c85a?w=400&q=80';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Multimedia kutubxona</h1>
          <p className="text-gray-600">Ta'lim materiallari va resurslar</p>
        </div>

        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Qidirish..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" onClick={() => load()}>
                <Filter className="w-4 h-4 mr-2" />
                Yangilash
              </Button>
            </div>
            <div className="flex gap-2 mt-4 flex-wrap">
              {categories.map((c) => (
                <Button
                  key={c.key}
                  variant={categoryFilter === c.key ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCategoryFilter(c.key)}
                >
                  {c.name} ({c.count})
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl">
            <TabsTrigger value="videos"><Video className="w-4 h-4 mr-2" />Video</TabsTrigger>
            <TabsTrigger value="audio"><Music className="w-4 h-4 mr-2" />Audio</TabsTrigger>
            <TabsTrigger value="materials"><BookOpen className="w-4 h-4 mr-2" />Materiallar</TabsTrigger>
            <TabsTrigger value="images"><ImageIcon className="w-4 h-4 mr-2" />Rasmlar</TabsTrigger>
          </TabsList>

          {loading ? (
            <div className="text-center py-16 text-gray-500">Yuklanmoqda...</div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-16 text-gray-500">Materiallar topilmadi</div>
          ) : (
            <>
              <TabsContent value="videos">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredItems.map((video, index) => (
                    <motion.div key={video.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                      <Card className="overflow-hidden hover:shadow-xl transition-all group cursor-pointer" onClick={() => openItem(video)}>
                        <div className="relative">
                          <img src={thumb(video)} alt={video.title} className="w-full h-48 object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button size="lg" className="rounded-full w-16 h-16"><Play className="w-8 h-8" /></Button>
                          </div>
                          {video.durationLabel && (
                            <Badge className="absolute top-3 right-3 bg-black/70">{video.durationLabel}</Badge>
                          )}
                        </div>
                        <CardContent className="p-4">
                          <h3 className="font-semibold mb-2">{video.title}</h3>
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <Badge variant="secondary">{video.category}</Badge>
                            <span>{video.views || 0} ko'rildi</span>
                          </div>
                          <Button variant="outline" size="sm" className="w-full mt-3" onClick={(e) => { e.stopPropagation(); openItem(video); }}>
                            <Play className="w-3 h-3 mr-1" />Ko'rish
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="audio">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredItems.map((audio, index) => (
                    <motion.div key={audio.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}>
                      <Card className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                              <Music className="w-8 h-8 text-white" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold mb-1">{audio.title}</h3>
                              <div className="flex items-center gap-3 text-sm text-gray-600 flex-wrap">
                                <Badge variant="secondary">{audio.category}</Badge>
                                <span>{audio.durationLabel}</span>
                                <span>{audio.views || 0} marta tinglangan</span>
                              </div>
                            </div>
                            <Button size="sm" className="rounded-full w-10 h-10 p-0" onClick={() => openItem(audio)}>
                              <Play className="w-5 h-5" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="materials">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredItems.map((material, index) => (
                    <motion.div key={material.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.05 }}>
                      <Card className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                              <BookOpen className="w-6 h-6 text-white" />
                            </div>
                            <Badge>{material.fileName?.split('.').pop()?.toUpperCase() || 'FILE'}</Badge>
                          </div>
                          <h3 className="font-semibold mb-2">{material.title}</h3>
                          <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                            <span>{material.fileSizeLabel}</span>
                            <span>{material.views || 0} yuklab olindi</span>
                          </div>
                          <Button variant="outline" className="w-full" asChild>
                            <a href={assetUrl(material.fileUrl)} download target="_blank" rel="noreferrer" onClick={() => registerLessonView(material.id)}>
                              <Download className="w-4 h-4 mr-2" />
                              Yuklab olish
                            </a>
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="images">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredItems.map((img, index) => (
                    <motion.div key={img.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.03 }}>
                      <Card className="overflow-hidden group cursor-pointer hover:shadow-lg transition-all" onClick={() => openItem(img)}>
                        <div className="relative aspect-square">
                          <img src={assetUrl(img.fileUrl)} alt={img.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button size="sm" variant="secondary">Ko'rish</Button>
                          </div>
                        </div>
                        <CardContent className="p-3">
                          <p className="text-sm font-medium truncate">{img.title}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>

      <Dialog open={!!viewer} onOpenChange={(o) => !o && setViewer(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewer?.title}</DialogTitle>
          </DialogHeader>
          {viewer?.type === 'video' && viewer.youtubeId && (
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${viewer.youtubeId}`}
                title={viewer.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
          {viewer?.type === 'audio' && viewer.fileUrl && (
            <div className="space-y-4">
              <audio controls className="w-full" src={assetUrl(viewer.fileUrl)} autoPlay />
              <p className="text-sm text-gray-600">{viewer.description}</p>
            </div>
          )}
          {viewer?.type === 'image' && viewer.fileUrl && (
            <img src={assetUrl(viewer.fileUrl)} alt={viewer.title} className="w-full rounded-lg max-h-[70vh] object-contain" />
          )}
          {viewer && (
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setViewer(null)}>
                <X className="w-4 h-4 mr-2" />Yopish
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
