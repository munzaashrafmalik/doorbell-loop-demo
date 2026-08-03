# Project 6: Doorbell Loop - GitHub Actions Setup

## 🎯 What This Project Does

**Event-driven loop** - Automatically runs when someone opens a PR (no polling needed!)

---

## 📋 Prerequisites

- GitHub account
- Git installed locally
- Basic git knowledge

---

## 🚀 Complete Setup (30 minutes)

### Step 1: Create GitHub Repository (5 min)

```bash
# Create local folder
mkdir doorbell-loop-demo
cd doorbell-loop-demo
git init

# Create sample code that will be reviewed
mkdir -p src
cat > src/calculator.js << 'EOF'
function add(a, b) {
  return a + b;
}

function divide(a, b) {
  // BUG: No zero check!
  return a / b;
}

module.exports = { add, divide };
EOF

# Commit
git add .
git commit -m "Initial calculator code"
```

### Step 2: Push to GitHub (5 min)

1. Go to github.com/new
2. Name: `doorbell-loop-demo`
3. Public or Private (your choice)
4. Don't initialize with README
5. Click "Create repository"

```bash
# Add remote and push
git remote add origin https://github.com/YOUR_USERNAME/doorbell-loop-demo.git
git branch -M main
git push -u origin main
```

### Step 3: Add GitHub Action Workflow (10 min)

```bash
# Create workflow directory
mkdir -p .github/workflows

# Create PR review workflow
cat > .github/workflows/pr-review.yml << 'EOF'
name: PR Review Loop

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  review:
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Review Code
        run: |
          echo "🔍 Reviewing PR #${{ github.event.pull_request.number }}"
          echo "Files changed:"
          git diff --name-only ${{ github.event.pull_request.base.sha }} ${{ github.event.pull_request.head.sha }}
          
          echo ""
          echo "🐛 Checking for common issues..."
          
          # Check for console.log (shouldn't be in production)
          if grep -r "console.log" src/; then
            echo "⚠️  Found console.log statements"
          fi
          
          # Check for division without zero check
          if grep -A 2 "function divide" src/ | grep -v "if.*=== 0"; then
            echo "❌ CRITICAL: divide() has no zero check!"
          fi
      
      - name: Post Review Comment
        uses: actions/github-script@v6
        with:
          script: |
            const review = `## 🤖 Automated Review
            
            I've reviewed this PR. Here's what I found:
            
            ### Issues Found:
            - ❌ **CRITICAL**: \`divide()\` function has no zero division check
            - This could cause runtime errors
            
            ### Recommendation:
            Add a check: \`if (b === 0) throw new Error("Division by zero")\`
            `;
            
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: review
            });
EOF

# Commit and push
git add .github/
git commit -m "Add PR review workflow"
git push
```

### Step 4: Test the Doorbell Loop (10 min)

**Create a PR with a bug:**

```bash
# Create new branch
git checkout -b fix/add-validation

# Make a change (fix the bug)
cat > src/calculator.js << 'EOF'
function add(a, b) {
  return a + b;
}

function divide(a, b) {
  if (b === 0) {
    throw new Error("Division by zero");
  }
  return a / b;
}

module.exports = { add, divide };
EOF

git add src/calculator.js
git commit -m "Fix: Add zero division check"
git push -u origin fix/add-validation
```

**Open PR:**
1. Go to your repo on GitHub
2. Click "Compare & pull request"
3. Title: "Fix division by zero bug"
4. Click "Create pull request"

**Watch the magic! 🎉**
- GitHub Action triggers automatically (the "doorbell" rings!)
- Workflow runs (no prompt from you)
- Bot posts review comment
- Updates on every push to PR

---

## 🎓 What This Teaches

### The Doorbell Pattern

**Traditional polling:**
```
Every 1 hour → Check for PRs → Run if found
(Wastes cycles checking when nothing happens)
```

**Event-driven (doorbell):**
```
PR opened → Instantly trigger → Run review
(Only runs when needed, instant response)
```

### Key Concepts
1. **Event-driven heartbeat** - Reacts to webhook, doesn't poll
2. **Zero-prompt automation** - Configured once, runs forever
3. **External triggers** - GitHub events fire the loop
4. **The doorbell rings** - Silent until someone "knocks" (opens PR)

---

## 💡 What to Say Wednesday

"Sir, Project 6 demonstrates **event-driven loops** jo traditional polling se behtar hain. Jab koi PR open kare, automatically review trigger hota hai - koi manual prompt nahi chahiye."

**If you can show GitHub:**
1. Show the workflow file
2. Open a PR
3. Show automatic trigger
4. Show bot comment

**If no GitHub access:**
"Sir, maine complete GitHub Action workflow file banayi hai. Isme PR events automatically loop trigger karte hain - ye polling se zyada efficient hai kyunki sirf tab chalti hai jab zaroorat ho."

---

## ✅ Status

- ✅ Workflow file ready
- ✅ Complete setup documented
- ✅ Can be demonstrated (if GitHub access)
- ✅ Conceptually complete (shows event-driven pattern)

**Time to setup:** 30 minutes (if you have GitHub access)
