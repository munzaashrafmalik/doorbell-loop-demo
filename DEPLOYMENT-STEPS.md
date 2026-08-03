# Project 6: Doorbell Loop - Deployment Steps

## 📁 Files Ready

This folder now contains:
- ✅ `src/calculator.js` - Code with intentional bug
- ✅ `.github/workflows/pr-review.yml` - GitHub Action
- ✅ `.gitignore` - Git ignore file
- ✅ `package.json` - Project metadata
- ✅ `README.md` - Documentation
- ✅ This deployment guide

---

## 🚀 DEPLOYMENT STEPS

### Step 1: Initialize Git (in this folder)

```powershell
cd "C:\Users\DELL\piaic 12 projects\project-06-doorbell-loop"
git init
git branch -M main
```

### Step 2: First Commit

```powershell
git add .
git status
git commit -m "Initial setup: Doorbell loop with GitHub Actions"
```

### Step 3: Create GitHub Repository

1. Go to: https://github.com/new
2. Repository name: `doorbell-loop-demo`
3. Visibility: **Public** ✅
4. Do NOT initialize with README
5. Click "Create repository"

### Step 4: Push to GitHub

```powershell
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/doorbell-loop-demo.git
git push -u origin main
```

### Step 5: Enable GitHub Actions

1. Go to your repo on GitHub
2. Click "Actions" tab
3. Enable workflows if asked

### Step 6: Create Fix Branch

```powershell
# Create branch
git checkout -b fix/add-zero-check

# Fix the bug in src/calculator.js
# Add this after line 18 (in divide function):
#   if (b === 0) {
#     throw new Error('Cannot divide by zero');
#   }

# Commit the fix
git add src/calculator.js
git commit -m "Fix: Add zero division check"
git push -u origin fix/add-zero-check
```

### Step 7: Open Pull Request

1. Go to GitHub repo
2. Click "Compare & pull request"
3. Title: "Fix: Add zero division check"
4. Click "Create pull request"
5. **Watch automated review appear!**

---

## ✅ SUCCESS = Automated Comment on PR

Project complete when bot comments without you typing any prompt!

---

## 💬 What To Say Wednesday

"Sir, Project 6 demonstrates event-driven loop. GitHub Action automatically triggers on PR open - no manual prompt. This is doorbell pattern - instant reaction to events."

---

**Ready to deploy? Follow steps above!**
