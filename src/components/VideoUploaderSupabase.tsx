import { useState, useRef } from 'react';
import { VideoCamera, Upload, X, CheckCircle, Warning, Clock } from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
import { toast } from 'sonner';

interface VideoUploaderSupabaseProps {
  category?: string;
  onComplete?: (videoUrl: string, thumbnailUrl?: string) => void;
  onError?: (error: string) => void;
  maxSizeMB?: number;
  minDurationSeconds?: number;
  maxDurationSeconds?: number;
}

// Default: 3 minutes (180 seconds), 200MB max file size
const DEFAULT_MAX_SIZE_MB = 200;
const DEFAULT_MIN_DURATION_SECONDS = 15;
const DEFAULT_MAX_DURATION_SECONDS = 180; // 3 minutes

export function VideoUploaderSupabase({
  category,
  onComplete,
  onError,
  maxSizeMB = DEFAULT_MAX_SIZE_MB,
  minDurationSeconds = DEFAULT_MIN_DURATION_SECONDS,
  maxDurationSeconds = DEFAULT_MAX_DURATION_SECONDS,
}: VideoUploaderSupabaseProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Validate video duration
  const validateVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';

      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        const duration = video.duration;
        resolve(duration);
      };

      video.onerror = () => {
        reject(new Error('Failed to load video metadata'));
      };

      video.src = URL.createObjectURL(file);
    });
  };

  // Handle file selection
  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    setError(null);

    // Validate file type
    if (!file.type.startsWith('video/')) {
      const errorMsg = 'Please select a video file';
      setError(errorMsg);
      onError?.(errorMsg);
      return;
    }

    // Validate file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      const errorMsg = `Video must be under ${maxSizeMB}MB`;
      setError(errorMsg);
      onError?.(errorMsg);
      return;
    }

    // Validate video duration
    try {
      const duration = await validateVideoDuration(file);
      setVideoDuration(duration);

      if (duration < minDurationSeconds) {
        const errorMsg = `Video must be at least ${minDurationSeconds} seconds long`;
        setError(errorMsg);
        onError?.(errorMsg);
        return;
      }

      if (duration > maxDurationSeconds) {
        const errorMsg = `Video must be no longer than ${maxDurationSeconds} seconds`;
        setError(errorMsg);
        onError?.(errorMsg);
        return;
      }

      // Set file and preview
      setVideoFile(file);
      const previewUrl = URL.createObjectURL(file);
      setVideoPreview(previewUrl);
      toast.success('Video validated successfully');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to validate video';
      setError(errorMsg);
      onError?.(errorMsg);
    }
  };

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  // Extract thumbnail from video
  const extractThumbnail = (videoFile: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      video.preload = 'metadata';
      video.muted = true;

      video.onloadeddata = () => {
        video.currentTime = video.duration / 2; // Get middle frame
      };

      video.onseeked = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx?.drawImage(video, 0, 0);
        const thumbnail = canvas.toDataURL('image/jpeg', 0.8);
        resolve(thumbnail);
      };

      video.onerror = () => {
        reject(new Error('Failed to extract thumbnail'));
      };

      video.src = URL.createObjectURL(videoFile);
    });
  };

  // Upload video to Supabase
  const handleUpload = async () => {
    if (!videoFile) {
      setError('Please select a video file');
      return;
    }

    setUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      // Generate unique filename
      const timestamp = Date.now();
      const sanitizedName = videoFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filename = `${timestamp}-${sanitizedName}`;

      // Extract thumbnail first
      let thumbnailUrl: string | undefined;
      try {
        const thumbnailDataUrl = await extractThumbnail(videoFile);
      // Upload thumbnail to Supabase Storage
      if (supabase) {
        const thumbnailBlob = await fetch(thumbnailDataUrl).then(r => r.blob());
        const thumbnailFilename = `${timestamp}-thumbnail.jpg`;
        
        const { data: thumbnailData, error: thumbnailError } = await supabase.storage
          .from('job-videos')
          .upload(`thumbnails/${thumbnailFilename}`, thumbnailBlob, {
            cacheControl: '3600',
            upsert: false,
          });

        if (!thumbnailError && thumbnailData) {
          const { data: { publicUrl } } = supabase.storage
            .from('job-videos')
            .getPublicUrl(`thumbnails/${thumbnailFilename}`);
          thumbnailUrl = publicUrl;
        }
      }
      } catch (thumbErr) {
        console.warn('Failed to extract/upload thumbnail:', thumbErr);
        // Continue without thumbnail
      }

      if (!supabase) {
        throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
      }

      // Upload video to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('job-videos')
        .upload(filename, videoFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      setUploadProgress(50);

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('job-videos')
        .getPublicUrl(data.path);

      setUploadProgress(100);

      // Optional: Trigger Edge Function for processing
      // Uncomment if you have a process-video Edge Function
      /*
      if (supabase) {
        const { data: result, error: fnError } = await supabase.functions
          .invoke('process-video', {
            body: { videoPath: data.path, category },
          });

        if (fnError) {
          console.warn('Edge function error:', fnError);
          // Continue anyway - video is uploaded
        }
      }
      */

      toast.success('Video uploaded successfully!');
      onComplete?.(publicUrl, thumbnailUrl);

      // Clean up preview URL
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
      }
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to upload video';
      setError(errorMsg);
      onError?.(errorMsg);
      toast.error(errorMsg);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Remove video
  const handleRemove = () => {
    setVideoFile(null);
    setVideoDuration(null);
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
      setVideoPreview('');
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setError(null);
  };

  // Format duration
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <VideoCamera className="w-5 h-5" weight="fill" />
          Upload Video
        </CardTitle>
        <CardDescription>
          Upload a video walkthrough of your project ({minDurationSeconds} seconds - {Math.floor(maxDurationSeconds / 60)} minutes, max {maxSizeMB}MB)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!videoFile ? (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 hover:bg-muted/30'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" weight="duotone" />
            <p className="text-sm font-medium mb-2">
              Drag and drop video here, or click to browse
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              MP4, MOV, or AVI • {minDurationSeconds} seconds - {Math.floor(maxDurationSeconds / 60)} minutes • Max {maxSizeMB}MB
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
            <Button variant="outline" size="sm">
              Choose Video File
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                src={videoPreview}
                controls
                className="w-full max-h-64"
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2"
                onClick={handleRemove}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground mb-1">Duration</p>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span className="font-semibold">
                    {videoDuration ? formatDuration(videoDuration) : 'Loading...'}
                  </span>
                  {videoDuration && (
                    <Badge
                      variant={
                        videoDuration >= minDurationSeconds && videoDuration <= maxDurationSeconds
                          ? 'default'
                          : 'destructive'
                      }
                    >
                      {videoDuration < minDurationSeconds
                        ? 'Too short'
                        : videoDuration > maxDurationSeconds
                        ? 'Too long'
                        : 'Valid'}
                    </Badge>
                  )}
                </div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">File Size</p>
                <p className="font-semibold">{formatFileSize(videoFile.size)}</p>
              </div>
            </div>

            {uploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}

            {error && (
              <Alert variant="destructive">
                <Warning className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!uploading && videoDuration && videoDuration >= minDurationSeconds && videoDuration <= maxDurationSeconds && (
              <Button
                onClick={handleUpload}
                className="w-full"
                size="lg"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload to Supabase
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

