/**
 * Job Photos for Social Media
 * 
 * Help contractors make social media posts from their job photos.
 * One button to post to TikTok or Instagram.
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Image, Edit, Share2, Download, Check } from 'lucide-react';
import { toast } from 'sonner';

interface SocialPostProps {
  jobId: string;
  contractorId: string;
  beforePhotos: string[];
  afterPhotos: string[];
  onPostCreated: (post: SocialPostData) => Promise<void>;
}

export interface SocialPostData {
  id: string;
  jobId: string;
  contractorId: string;
  caption: string;
  photos: string[];
  platform?: 'tiktok' | 'instagram' | 'download';
  postedAt?: Date;
}

export function SocialPost({
  jobId,
  contractorId,
  beforePhotos,
  afterPhotos,
  onPostCreated,
}: SocialPostProps) {
  const [caption, setCaption] = useState('Another job done! 🎉');
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const allPhotos = [...beforePhotos, ...afterPhotos];

  const togglePhoto = (photoUrl: string) => {
    if (selectedPhotos.includes(photoUrl)) {
      setSelectedPhotos(selectedPhotos.filter(p => p !== photoUrl));
    } else {
      setSelectedPhotos([...selectedPhotos, photoUrl]);
    }
  };

  const handlePost = async (platform: 'tiktok' | 'instagram' | 'download') => {
    if (selectedPhotos.length === 0) {
      toast.error('Please select at least one photo');
      return;
    }

    setIsProcessing(true);
    try {
      const postData: SocialPostData = {
        id: `post-${Date.now()}`,
        jobId,
        contractorId,
        caption: caption.trim() || 'Another job done! 🎉',
        photos: selectedPhotos,
        platform,
        postedAt: platform !== 'download' ? new Date() : undefined,
      };

      if (platform === 'download') {
        // Generate downloadable image
        await generateDownloadablePost(postData);
        await trackSocialPost('created', contractorId, 'download');
        toast.success('Post downloaded!');
      } else {
        // In production, integrate with TikTok/Instagram APIs
        await onPostCreated(postData);
        await trackSocialPost('posted', contractorId, platform);
        toast.success(`Post ${platform === 'tiktok' ? 'shared to TikTok' : 'shared to Instagram'}!`);
      }
    } catch (error) {
      toast.error(`Failed to ${platform === 'download' ? 'download' : 'post'}`);
      console.error('Social post error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Share2 className="w-5 h-5" />
          <CardTitle className="text-lg">Create Social Media Post</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Select photos from your job and create a post for social media.
        </p>

        {allPhotos.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Image className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No photos available for this job</p>
          </div>
        ) : (
          <>
            <div>
              <Label>Select Photos</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {allPhotos.map((photoUrl, index) => (
                  <div
                    key={index}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                      selectedPhotos.includes(photoUrl)
                        ? 'border-blue-500 ring-2 ring-blue-200'
                        : 'border-gray-200'
                    }`}
                    onClick={() => togglePhoto(photoUrl)}
                  >
                    <img
                      src={photoUrl}
                      alt={`Photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {selectedPhotos.includes(photoUrl) && (
                      <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                        <Check className="w-6 h-6 text-white" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {selectedPhotos.length} photo{selectedPhotos.length !== 1 ? 's' : ''} selected
              </p>
            </div>

            <div>
              <Label htmlFor="caption">Caption</Label>
              <Textarea
                id="caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
                placeholder="Write a caption for your post..."
                className="mt-1"
              />
            </div>

            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <p className="text-sm font-medium mb-2">Preview:</p>
              <div className="space-y-2">
                {selectedPhotos.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {selectedPhotos.slice(0, 4).map((photoUrl, index) => (
                      <img
                        key={index}
                        src={photoUrl}
                        alt={`Preview ${index + 1}`}
                        className="w-full aspect-square object-cover rounded"
                      />
                    ))}
                  </div>
                )}
                <p className="text-sm text-gray-700">{caption || 'Another job done! 🎉'}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => handlePost('download')}
                disabled={isProcessing || selectedPhotos.length === 0}
                variant="outline"
                className="flex-1"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button
                onClick={() => handlePost('instagram')}
                disabled={isProcessing || selectedPhotos.length === 0}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Post to Instagram
              </Button>
              <Button
                onClick={() => handlePost('tiktok')}
                disabled={isProcessing || selectedPhotos.length === 0}
                className="flex-1 bg-black hover:bg-gray-800 text-white"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Post to TikTok
              </Button>
            </div>

            <p className="text-xs text-gray-500 text-center">
              Review everything before posting. Nothing posts without your confirmation.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

// Generate downloadable post image
async function generateDownloadablePost(postData: SocialPostData): Promise<void> {
  // In production, use canvas or image processing library to create post image
  console.log('Generating downloadable post:', postData.id);
}

// Analytics tracking
async function trackSocialPost(
  action: 'created' | 'posted',
  contractorId: string,
  platform: 'tiktok' | 'instagram' | 'download'
): Promise<void> {
  try {
    const data = {
      action,
      contractorId,
      platform,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `social-post-${contractorId}-${Date.now()}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'social-post-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      created: 0,
      posted: 0,
      tiktok: 0,
      instagram: 0,
      downloaded: 0,
    };

    stats[action === 'created' ? 'created' : 'posted']++;
    if (action === 'posted') {
      stats[platform]++;
    } else if (platform === 'download') {
      stats.downloaded++;
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track social post analytics:', error);
  }
}

