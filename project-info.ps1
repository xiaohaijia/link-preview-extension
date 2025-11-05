# 链接预览助手 - 项目信息脚本
# 快速查看项目状态和文件信息

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   🔗 链接预览助手 - 项目信息" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查文件是否存在
Write-Host "📁 文件检查：" -ForegroundColor Yellow
Write-Host ""

$files = @(
    @{Name="manifest.json"; Desc="扩展配置文件"},
    @{Name="content.js"; Desc="核心逻辑脚本"},
    @{Name="styles.css"; Desc="样式文件"},
    @{Name="test-page.html"; Desc="测试页面"},
    @{Name="README.md"; Desc="使用文档"},
    @{Name="INSTALL.md"; Desc="安装指南"},
    @{Name="icons\icon-generator.html"; Desc="图标生成器"}
)

foreach ($file in $files) {
    if (Test-Path $file.Name) {
        $size = (Get-Item $file.Name).Length
        $sizeKB = [math]::Round($size / 1KB, 2)
        Write-Host "  ✅ $($file.Name.PadRight(30))" -NoNewline -ForegroundColor Green
        Write-Host "$($file.Desc) " -NoNewline -ForegroundColor Gray
        Write-Host "($sizeKB KB)" -ForegroundColor DarkGray
    } else {
        Write-Host "  ❌ $($file.Name.PadRight(30))" -NoNewline -ForegroundColor Red
        Write-Host "$($file.Desc) - 文件缺失！" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# 检查图标文件
Write-Host ""
Write-Host "🎨 图标文件状态：" -ForegroundColor Yellow
Write-Host ""

$iconFiles = @("icons\icon16.png", "icons\icon48.png", "icons\icon128.png")
$iconsExist = $true

foreach ($icon in $iconFiles) {
    if (Test-Path $icon) {
        Write-Host "  ✅ $icon" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  $icon - 未生成" -ForegroundColor Yellow
        $iconsExist = $false
    }
}

if (-not $iconsExist) {
    Write-Host ""
    Write-Host "  💡 提示：打开 icons\icon-generator.html 生成图标" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# 显示代码统计
Write-Host ""
Write-Host "📊 代码统计：" -ForegroundColor Yellow
Write-Host ""

if (Test-Path "content.js") {
    $jsLines = (Get-Content "content.js").Count
    Write-Host "  JavaScript:  $jsLines 行" -ForegroundColor White
}

if (Test-Path "styles.css") {
    $cssLines = (Get-Content "styles.css").Count
    Write-Host "  CSS:         $cssLines 行" -ForegroundColor White
}

if (Test-Path "test-page.html") {
    $htmlLines = (Get-Content "test-page.html").Count
    Write-Host "  HTML:        $htmlLines 行" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

# 快速操作指南
Write-Host ""
Write-Host "🚀 快速开始：" -ForegroundColor Yellow
Write-Host ""
Write-Host "  1. 生成图标：" -ForegroundColor White
Write-Host "     在浏览器中打开: icons\icon-generator.html" -ForegroundColor Gray
Write-Host ""
Write-Host "  2. 安装扩展：" -ForegroundColor White
Write-Host "     • 打开 Chrome：chrome://extensions/" -ForegroundColor Gray
Write-Host "     • 启用「开发者模式」" -ForegroundColor Gray
Write-Host "     • 点击「加载已解压的扩展程序」" -ForegroundColor Gray
Write-Host "     • 选择本项目文件夹" -ForegroundColor Gray
Write-Host ""
Write-Host "  3. 测试功能：" -ForegroundColor White
Write-Host "     在浏览器中打开: test-page.html" -ForegroundColor Gray
Write-Host ""
Write-Host "  4. 查看文档：" -ForegroundColor White
Write-Host "     详细说明: README.md" -ForegroundColor Gray
Write-Host "     安装指南: INSTALL.md" -ForegroundColor Gray
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "✨ 项目已准备就绪！开始体验吧！" -ForegroundColor Green
Write-Host ""
