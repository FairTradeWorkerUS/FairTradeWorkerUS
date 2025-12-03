#!/bin/bash

# Supabase Video Storage Setup Script
# This script helps you set up the video storage bucket via Supabase CLI

echo "🎥 Setting up Supabase Video Storage..."
echo ""

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI is not installed."
    echo "Install it with: npm install -g supabase"
    exit 1
fi

# Check if user is logged in
if ! supabase projects list &> /dev/null; then
    echo "❌ Not logged in to Supabase CLI."
    echo "Login with: supabase login"
    exit 1
fi

echo "✅ Supabase CLI is ready"
echo ""

# Prompt for project reference
read -p "Enter your Supabase project reference ID: " PROJECT_REF

if [ -z "$PROJECT_REF" ]; then
    echo "❌ Project reference is required"
    exit 1
fi

echo ""
echo "📋 Setting up storage bucket..."

# Link to project
supabase link --project-ref "$PROJECT_REF"

# Run the SQL migration
echo "Running SQL migration..."
supabase db execute -f scripts/setup-supabase-video-storage.sql

echo ""
echo "✅ Video storage setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Verify the bucket exists in Supabase Dashboard → Storage"
echo "2. Test upload with a video file"
echo "3. Check that public URLs are accessible"
echo ""

