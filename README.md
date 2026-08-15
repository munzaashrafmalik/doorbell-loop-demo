# Project 6: The Doorbell Loop 🔔

**Purpose:** A loop that reacts to a pull request - with no prompt typed. The "doorbell" that rings when someone knocks (opens PR).

---

## 📋 What You'll Learn

- **Event-driven heartbeat** (reacts, doesn't poll)
- **GitHub triggers** (PR opened, synchronized, etc.)
- **Zero-prompt automation** (configured once, runs forever)
- **The doorbell pattern** (silent until event happens)

**Key Concept:** Unlike schedules (check every hour), events react instantly when something happens.

---

## 🎯 The Challenge

Build a loop where:
1. Someone opens a PR
2. Loop fires automatically (no prompt from you)
3. Reviews the PR and comments
4. Catches a planted bug
5. Updates on every push to PR

**Done when:** You open PR with bug, loop catches it without you doing anything.

---

## ⚙️ Configuration

**Frequency:** On PR events (instant reaction)  
**Risk Level:** Low (only comments, doesn't merge)  
**Time:** 45-60 minutes  
**Difficulty:** Medium (GitHub setup required)

---

## 🚀 Setup Instructions

### Step 1: Create Sample Code for PR

```bash
cd project-06-doorbell-loop

# Create a file to be changed in PR
mkdir -p src

cat > src/calculator.js << 'EOF'
// Simple calculator with intentional bugs for PR review

class Calculator {
  add(a, b) {
    return a + b;
  }

  subtract(a, b) {
    return a - b;
  }

  multiply(a, b) {
    return a * b;
  }

  divide(a, b) {
    // BUG: No zero division check
    return a / b;
  }

  average(numbers) {
    if (numbers.length === 0) {
      return 0;
    }
    const sum = numbers.reduce((a, b) => a + b, 0);
    return sum / numbers.length;
  }
}

module.exports = Calculator;
EOF

cat > README.md << 'EOF'
# Doorbell Loop Demo

This repo demonstrates event-driven loops.

## Try It

1. Make a change to src/calculator.js
2. Open a PR
3. Watch the automated review appear!

## Known Issues

- divide() has no zero-division check
- This is intentional for demo purposes
EOF

git init
git add .
git commit -m "feat: initial calculator with known bug"
```

### Step 2: Setup for GitHub

```bash
# Create on GitHub first
gh repo create doorbell-loop-demo --public --source=. --remote=origin --push

# Or push to existing repo
git remote add origin <your-repo-url>
git push -u origin main
```

### Step 3: Create Review Skill

```bash
mkdir -p .claude/skills/pr-review

cat > .claude/skills/pr-review/SKILL.md << 'EOF'
---
name: pr-review
description: Automated PR review that catches bugs
---

# PR Review Skill

Review pull request and comment with findings.

## Step 1: Get PR Details

```bash
# These variables are provided by the trigger:
# PR_NUMBER, PR_TITLE, PR_AUTHOR, PR_BRANCH

echo "Reviewing PR #$PR_NUMBER: $PR_TITLE"
echo "Author: $PR_AUTHOR"
```

## Step 2: Get Changed Files

```bash
gh pr diff $PR_NUMBER > pr.diff

# List changed files
gh pr view $PR_NUMBER --json files --jq '.files[].path'
```

## Step 3: Review for Common Issues

Check for:
- **Missing error handling** (division by zero, null checks)
- **Security issues** (SQL injection, XSS)
- **Performance issues** (inefficient loops, memory leaks)
- **Style issues** (naming, formatting)
- **Missing tests** (new code without tests)

## Step 4: Generate Review Comment

```markdown
## 🤖 Automated Review

**Files changed:** 2
**Lines added:** +45
**Lines removed:** -3

### ⚠️ Issues Found: 2

#### 1. Missing Error Handling (src/calculator.js:18)
**Severity:** HIGH

```javascript
divide(a, b) {
  return a / b;  // ❌ No check for b === 0
}
```

**Recommendation:** Add zero division check
```javascript
divide(a, b) {
  if (b === 0) {
    throw new Error('Division by zero');
  }
  return a / b;
}
```

#### 2. Missing Tests
**Severity:** MEDIUM

New calculator methods added but no tests included.
Please add test coverage for divide() and average().

### ✅ Good Practices Found

- Clear function names
- Proper error handling in average()
- JSDoc comments present

---
*Automated review by doorbell-loop*
*Triggered on PR #$PR_NUMBER*
```

## Step 5: Post Comment

```bash
gh pr comment $PR_NUMBER --body "$REVIEW_COMMENT"
```

## Important Rules

✓ Review every PR (no filter)
✓ Be constructive, not critical
✓ Suggest fixes, don't just complain
✓ Flag security issues prominently
✓ Update review on every push

✗ Never auto-merge
✗ Never close PRs automatically
✗ Never be rude or dismissive
EOF
```

### Step 4A: Setup with Claude Code Routine

```bash
# Go to: claude.ai/code/routines
# Click: New Routine
# Fill in:

Name: PR Review Bot
Prompt: Run the pr-review skill for this pull request
Trigger: Pull Request
  Events: opened, synchronize
  Branches: all
Repos: [Select your doorbell-loop-demo repo]
Connectors: GitHub

# Important: Install Claude GitHub App on repo!
# Needed for PR triggers to work
```

### Step 4B: Setup with OpenCode + GitHub Actions

```bash
mkdir -p .github/workflows

cat > .github/workflows/pr-review.yml << 'EOF'
name: Doorbell Loop - PR Review

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  review:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
    
    steps:
      - uses: actions/checkout@v4
      
      - uses: anomalyco/opencode/github@latest
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
        with:
          model: anthropic/claude-sonnet-5
          prompt: |
            Review this pull request (#${{ github.event.pull_request.number }}).
            
            Check for:
            - Missing error handling
            - Security issues
            - Code quality issues
            - Missing tests
            
            Post your findings as a PR comment.
            Be constructive and suggest fixes.
EOF

git add .github/workflows/pr-review.yml
git commit -m "ci: add automated PR review"
git push
```

---

## 🧪 Test the Doorbell

### Create Test PR with Bug

```bash
# Create feature branch
git checkout -b feat/add-power-function

# Add new function WITH A BUG
cat >> src/calculator.js << 'EOF'

  // New feature: calculate power
  power(base, exponent) {
    // BUG: No handling for negative exponents
    // BUG: No handling for 0^0 edge case
    let result = 1;
    for (let i = 0; i < exponent; i++) {
      result *= base;
    }
    return result;
  }
EOF

git add src/calculator.js
git commit -m "feat: add power function

Adds calculation of base^exponent.
Works for positive integers."

git push -u origin feat/add-power-function

# Open PR
gh pr create \
  --title "Add power function" \
  --body "Adds exponentiation to calculator.

New method: power(base, exponent)

Example:
- power(2, 3) = 8
- power(5, 2) = 25"
```

### What Should Happen

**Within 1-2 minutes:**
1. ✅ PR opened
2. 🔔 Doorbell rings (trigger fires)
3. 🤖 Review bot wakes up
4. 📝 Analyzes changes
5. 💬 Posts comment with findings

**Expected comment:**
```
🤖 Automated Review

⚠️ Issues Found: 2

1. Missing negative exponent handling (line 32)
   power(2, -2) will return 1 (wrong)
   Should return 0.25

2. Edge case not handled (0^0)
   Mathematically undefined
   Need explicit handling

Recommendation:
- Add check for exponent < 0
- Add check for base === 0 && exponent === 0
- Consider using Math.pow() for edge cases
```

### Test Update on Push

```bash
# Fix one bug
# (Edit src/calculator.js to add negative check)

git add .
git commit -m "fix: handle negative exponents"
git push

# Doorbell rings AGAIN on synchronize event
# New review comment appears!
```

---

## 🎯 Success Criteria

**Done when ALL of these are true:**

- [ ] PR opened without manual trigger
- [ ] Review comment appears automatically
- [ ] Review catches the planted bugs
- [ ] Pushing to PR triggers new review
- [ ] You understand: event-driven ≠ polling

**The key moment:**
When you open a PR and walk away, then come back 2 minutes later to find the review already there - **that's the doorbell working!**

---

## 💰 Cost Estimate

- **Per PR review:** ~$0.10
- **Per update:** ~$0.05
- **Monthly cost:** Depends on PR volume
  - 10 PRs/month = $1.00
  - 50 PRs/month = $5.00
  - 100 PRs/month = $10.00

**Cost grows with activity, not time!**

---

## 🔔 The Doorbell Pattern

### Schedule vs Event

**Schedule (polls):**
```
9am: Check for PRs → None found → Wait
10am: Check for PRs → None found → Wait
11am: Check for PRs → Found 1! → Review
12pm: Check for PRs → Same 1 → Skip
```
**Cost:** 24 checks/day whether PRs exist or not

**Event (reacts):**
```
(Silent... waiting...)
PR opened → 🔔 DING! → Review immediately
(Silent... waiting...)
PR updated → 🔔 DING! → Review again
(Silent... waiting...)
```
**Cost:** Only when PRs actually happen

### Why It's Called "Doorbell"

- **Quiet by default** (no wasted runs)
- **Instant reaction** (no delay waiting for next check)
- **Event-specific** (knows what triggered it)
- **Scales perfectly** (1 PR = 1 run, 100 PRs = 100 runs)

---

## ⚠️ Common Issues

### Issue: Review doesn't appear
**Check:**
1. GitHub App installed on repo?
2. Routine enabled (not paused)?
3. Correct repository selected?
4. PR not from fork? (security restriction)

### Issue: Review appears but is empty
**Cause:** Skill couldn't access PR details  
**Fix:** Check connector permissions

### Issue: Multiple reviews on one PR
**Cause:** Trigger fires on every commit  
**Fix:** This is correct! It re-reviews on updates

---

## 💡 Extensions

### Add More Triggers
```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened]
  issue_comment:  # Review when @bot mentioned
  pull_request_review:  # React to human reviews
```

### Add Filters
```yaml
# Only review specific branches
if: github.base_ref == 'main'

# Only for certain authors
if: github.actor != 'dependabot'

# Only for specific files
if: contains(github.event.pull_request.changed_files, 'src/')
```

### Add Auto-Approval
```yaml
# For safe changes only
- If: all tests pass AND no security issues
  Then: Approve PR (still need human to merge)
```

---

## 🎓 Key Takeaways

**What You Learned:**
1. ✅ Event-driven fires instantly
2. ✅ No polling, no wasted runs
3. ✅ Scales with activity
4. ✅ Setup once, works forever
5. ✅ The doorbell pattern

**The 4 heartbeat types (complete!):**
1. ✅ In-session (Project 1)
2. ✅ Conditional (Project 2)
3. ✅ Scheduled (Project 3)
4. ✅ Event-driven (Project 6) ← You are here

**When to use event-driven:**
- ✅ React to PR/issue/push
- ✅ Webhook from external service
- ✅ User action triggers work
- ✅ Cost matters (pay per event, not per time)

---

## 🚀 Next Steps

After this works:
1. **Project 7:** Break it and debug from logs
2. **Project 8:** Combine all heartbeat types
3. **Production:** Add to real repos

---

**This completes the 4 heartbeats!** You now know how loops can start: manually, conditionally, on schedule, or on events.

**When your doorbell rings for the first PR, you'll see why event-driven is powerful.** 🔔

# Demo change for PR demo-pr-6865
- Doorbell loop test at 2026-08-15_18:03:49
