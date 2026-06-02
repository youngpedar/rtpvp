#!/bin/bash

echo "🚀 Pushing to GitHub..."
echo ""

# Ask for credentials
read -p "GitHub Username (youngpedar): " username
username=${username:-youngpedar}

read -s -p "GitHub Personal Access Token: " token
echo ""

# Push using the token
git push https://${username}:${token}@github.com/youngpedar/rtpvp.git main

echo ""
echo "✓ Done! Check your repository at: https://github.com/youngpedar/rtpvp"