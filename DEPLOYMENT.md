<!-- DEPLOYMENT GUIDE -->

# CrisisGraph Pro - Deployment Guide

## Quick Start (Choose One)

### Option 1: Python HTTP Server (Recommended for Beginners)
```bash
# Navigate to project directory
cd palcement\ project

# Start built-in Python server
python -m http.server 8000

# Open browser to http://localhost:8000
```

### Option 2: Node.js with serve
```bash
# Install serve globally (one-time)
npm install -g serve

# Navigate to project directory
cd palcement\ project

# Start server
serve .

# Open browser to http://localhost:3000
```

### Option 3: VS Code Live Server Extension
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"
4. Browser will open automatically

### Option 4: Direct File Access
```bash
# Simply open index.html in a modern browser
# Works locally but some features may be limited
open index.html  # macOS
start index.html # Windows
```

---

## Browser Requirements

- **Chrome/Edge/Firefox/Safari:** Latest 2 versions
- **ES6 Module Support:** Required (all modern browsers)
- **Canvas Support:** Required for graph visualization
- **Recommended RAM:** 4GB+ for large graphs (100+ nodes)

---

## Project Structure for Deployment

```
project-root/
├── index.html              ← Entry point
├── style.css              ← Styling
├── main.js                ← Application (ES6 module)
├── package.json           ← Metadata
├── README.md              ← Documentation
│
└── src/
    ├── core/              ← Data structures
    ├── algorithms/        ← Graph algorithms
    ├── engine/            ← Execution engine
    ├── ui/                ← UI components
    └── crisis/            ← Simulations
```

---

## Deploying to Production (GitHub Pages)

### Step 1: Create GitHub Repository
```bash
git init
git add .
git commit -m "Initial CrisisGraph Pro"
git remote add origin https://github.com/USERNAME/crisisgraph-pro.git
git branch -M main
git push -u origin main
```

### Step 2: Enable GitHub Pages
1. Go to Repository Settings
2. Scroll to "GitHub Pages"
3. Set source to: "Deploy from branch" → main branch → root folder
4. Wait 1-2 minutes for deployment
5. Site will be available at: `https://USERNAME.github.io/crisisgraph-pro`

---

## Deploying to Netlify (Easiest)

### Method 1: Git Integration
1. Push code to GitHub
2. Go to [netlify.com](https://netlify.com)
3. Click "New site from Git"
4. Select your GitHub repo
5. Build settings:
   - Build command: (leave empty)
   - Publish directory: (leave empty, root is correct)
6. Deploy

### Method 2: Drag & Drop
1. Zip the entire project folder
2. Go to [netlify.com](https://netlify.com)
3. Drag & drop the zip file
4. Site goes live immediately

---

## Deploying to Vercel

1. Import project from GitHub at [vercel.com](https://vercel.com)
2. Leave all settings to defaults
3. Click Deploy
4. Site available at `crisisgraph-pro-[random].vercel.app`

---

## Deploying to AWS S3 + CloudFront

```bash
# 1. Create S3 bucket
aws s3 mb s3://crisisgraph-pro

# 2. Upload files
aws s3 sync . s3://crisisgraph-pro --exclude ".git*"

# 3. Enable public access and website hosting
# (via AWS Console or CLI)

# 4. Create CloudFront distribution for caching
```

---

## Performance Optimization Checklist

- ✅ Gzip compression enabled on server
- ✅ CSS minification (optional - already <100KB)
- ✅ JS modules load only when needed
- ✅ Canvas rendering optimized at 60 FPS
- ✅ No blocking operations on main thread

---

## Troubleshooting Deployment

### Issue: "Module not found" errors
**Solution:** Ensure server is running (not file:// access)

### Issue: Canvas not rendering
**Solution:** Check browser console for errors, may need CORS headers

### Issue: Slow performance with large graphs
**Solution:** Limit to ~200 nodes for smooth visualization

### Issue: CSS/JS not loading
**Solution:** Verify relative paths are correct from deployment root

---

## Environment Variables (None Required)

CrisisGraph Pro has **ZERO environment dependencies**.  
It's pure client-side JavaScript with no backend needed.

---

## Content Security Policy Headers (Optional)

For production, consider adding these headers:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
```

---

## SSL/HTTPS

All deployments above automatically provide HTTPS:
- GitHub Pages: ✅ HTTPS included
- Netlify: ✅ HTTPS included (free Let's Encrypt)
- Vercel: ✅ HTTPS included (free Let's Encrypt)
- AWS CloudFront: ✅ HTTPS optional (recommended)

---

## Version Management

This is v1.0 (stable).  
Production ready for educational and portfolio use.

---

## Support

- Check README.md for feature documentation
- Review JSDoc comments in source files
- Open browser DevTools for debugging

---

## License

MIT - Free for educational and portfolio use.

