# Script para verificar que el video esté listo
Write-Host "🎬 Verificador de Videos para el Juego" -ForegroundColor Cyan
Write-Host ""

$videosPath = $PSScriptRoot
$videos = Get-ChildItem -Path $videosPath -Filter "*.mp4"

if ($videos.Count -eq 0) {
    Write-Host "❌ No se encontraron archivos MP4 en esta carpeta" -ForegroundColor Red
    Write-Host ""
    Write-Host "📝 Instrucciones:" -ForegroundColor Yellow
    Write-Host "   1. Coloca tu archivo MP4 en esta carpeta: $videosPath"
    Write-Host "   2. Renómbralo a 'navidad.mp4' o edita js/game.js línea ~1104"
    Write-Host "   3. Ejecuta este script de nuevo para verificar"
} else {
    Write-Host "✅ Videos encontrados:" -ForegroundColor Green
    Write-Host ""
    foreach ($video in $videos) {
        $sizeMB = [math]::Round($video.Length / 1MB, 2)
        Write-Host "   📹 $($video.Name) - $sizeMB MB" -ForegroundColor White
    }
    Write-Host ""
    Write-Host "🎮 Para usar en el juego:" -ForegroundColor Cyan
    Write-Host "   1. Asegúrate de que js/game.js tenga la línea:"
    Write-Host "      tvVideo.src='/videos/$($videos[0].Name)';"
    Write-Host "   2. Reinicia el servidor: node server.js"
    Write-Host "   3. Abre el juego y presiona E en el TV"
}

Write-Host ""
Write-Host "Presiona cualquier tecla para salir..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
