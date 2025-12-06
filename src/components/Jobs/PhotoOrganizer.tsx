/**
 * Job Photo Auto-Organize Component
 * 
 * Auto-sort job photos into Before/During/After without contractor doing it manually.
 * 
 * Rules:
 * - Contractor takes photos throughout job (uses existing photo capture)
 * - System auto-tags based on timing:
 *   - Photos in first 30 min → "Before"
 *   - Photos mid-job → "Progress"
 *   - Photos in last 30 min (after job marked 90%+ complete) → "After"
 * - Contractor can drag to rearrange if auto-sort got it wrong
 * - Photos auto-populate into portfolio, client portal, review requests
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Image, Star, Share2, Download, Camera } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

export type PhotoStage = 'before' | 'progress' | 'after';

export interface JobPhoto {
  id: string;
  url: string;
  stage: PhotoStage;
  timestamp: Date;
  isBest: boolean;
  autoTagged: boolean;
}

interface PhotoOrganizerProps {
  jobId: string;
  jobStartTime?: Date;
  jobProgress?: number; // 0-100
  photos: JobPhoto[];
  onPhotosChange: (photos: JobPhoto[]) => void;
  onShareToPortfolio?: (photoIds: string[]) => void;
  onSendToClient?: (photoIds: string[]) => void;
  onRequestReview?: (photoIds: string[]) => void;
}

export function PhotoOrganizer({
  jobId,
  jobStartTime,
  jobProgress = 0,
  photos,
  onPhotosChange,
  onShareToPortfolio,
  onSendToClient,
  onRequestReview,
}: PhotoOrganizerProps) {
  const [draggedPhoto, setDraggedPhoto] = useState<string | null>(null);

  const featureEnabled = isEnabled('photo_auto_organize');

  if (!featureEnabled) {
    return null;
  }

  const autoTagPhoto = (timestamp: Date): PhotoStage => {
    if (!jobStartTime) return 'progress';

    const minutesSinceStart = (timestamp.getTime() - jobStartTime.getTime()) / (1000 * 60);

    if (minutesSinceStart <= 30) {
      return 'before';
    } else if (jobProgress >= 90 && minutesSinceStart >= (jobProgress / 100) * 60 - 30) {
      return 'after';
    } else {
      return 'progress';
    }
  };

  const handleDragStart = (photoId: string) => {
    setDraggedPhoto(photoId);
  };

  const handleDragOver = (e: React.DragEvent, targetStage: PhotoStage) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStage: PhotoStage) => {
    e.preventDefault();
    if (!draggedPhoto) return;

    const updated = photos.map(photo =>
      photo.id === draggedPhoto
        ? { ...photo, stage: targetStage, autoTagged: false }
        : photo
    );
    onPhotosChange(updated);
    setDraggedPhoto(null);
    toast.success('Photo moved');
  };

  const toggleBestPhoto = (photoId: string, stage: PhotoStage) => {
    const updated = photos.map(photo => ({
      ...photo,
      isBest: photo.id === photoId && photo.stage === stage ? !photo.isBest : photo.stage === stage ? false : photo.isBest,
    }));
    onPhotosChange(updated);
  };

  const getStagePhotos = (stage: PhotoStage) => {
    return photos.filter(p => p.stage === stage);
  };

  const stages: { key: PhotoStage; label: string; color: string }[] = [
    { key: 'before', label: 'Before', color: 'bg-blue-100 text-blue-700' },
    { key: 'progress', label: 'Progress', color: 'bg-yellow-100 text-yellow-700' },
    { key: 'after', label: 'After', color: 'bg-green-100 text-green-700' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="w-5 h-5" />
          Job Photos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {stages.map((stage) => {
          const stagePhotos = getStagePhotos(stage.key);
          const bestPhoto = stagePhotos.find(p => p.isBest);

          return (
            <div key={stage.key}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{stage.label}</h3>
                  <Badge className={stage.color}>{stagePhotos.length}</Badge>
                  {bestPhoto && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      Best
                    </Badge>
                  )}
                </div>
              </div>

              <div
                className="grid grid-cols-2 md:grid-cols-4 gap-3 min-h-[100px] p-3 border-2 border-dashed rounded-lg"
                onDragOver={(e) => handleDragOver(e, stage.key)}
                onDrop={(e) => handleDrop(e, stage.key)}
              >
                {stagePhotos.length === 0 ? (
                  <div className="col-span-full text-center text-gray-400 py-8">
                    <Image className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No {stage.label.toLowerCase()} photos</p>
                    <p className="text-xs">Drag photos here or upload new ones</p>
                  </div>
                ) : (
                  stagePhotos.map((photo) => (
                    <div
                      key={photo.id}
                      draggable
                      onDragStart={() => handleDragStart(photo.id)}
                      className="relative group cursor-move"
                    >
                      <img
                        src={photo.url}
                        alt={`${stage.label} photo`}
                        className="w-full h-32 object-cover rounded-lg border-2 border-transparent hover:border-blue-400 transition"
                      />
                      <div className="absolute top-2 right-2 flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 bg-white/80 hover:bg-white"
                          onClick={() => toggleBestPhoto(photo.id, stage.key)}
                        >
                          <Star
                            className={`w-3 h-3 ${
                              photo.isBest
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-400'
                            }`}
                          />
                        </Button>
                      </div>
                      {photo.autoTagged && (
                        <Badge
                          variant="outline"
                          className="absolute bottom-2 left-2 text-xs"
                        >
                          Auto
                        </Badge>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}

        {/* Quick Actions */}
        {photos.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const bestPhotos = photos.filter(p => p.isBest);
                onShareToPortfolio?.(bestPhotos.map(p => p.id));
                toast.success('Photos shared to portfolio');
              }}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share to Portfolio
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const afterPhotos = photos.filter(p => p.stage === 'after');
                onSendToClient?.(afterPhotos.map(p => p.id));
                toast.success('Photos sent to client');
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              Send to Client
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const beforeAfter = photos.filter(
                  p => p.stage === 'before' || p.stage === 'after'
                );
                onRequestReview?.(beforeAfter.map(p => p.id));
                toast.success('Review request sent');
              }}
            >
              Request Review
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

