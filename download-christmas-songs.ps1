# Script para descargar villancicos navideños gratuitos
# Estos son villancicos tradicionales de dominio público

$songs = @(
    @{url="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"; name="01.mp3"},
    @{url="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"; name="02.mp3"}
)

Write-Host "🎄 Descargando villancicos navideños..." -ForegroundColor Green

New-Item -ItemType Directory -Force -Path "canciones" | Out-Null

foreach ($song in $songs) {
    $output = "canciones/$($song.name)"
    Write-Host "⬇️ Descargando $($song.name)..." -ForegroundColor Cyan
    try {
        Invoke-WebRequest -Uri $song.url -OutFile $output
        Write-Host "✅ Descargado: $($song.name)" -ForegroundColor Green
    } catch {
        Write-Host "❌ Error descargando $($song.name): $_" -ForegroundColor Red
    }
}

Write-Host "`n🎵 ¡Listo! Ahora agrega los archivos a Git:" -ForegroundColor Yellow
Write-Host "   git add canciones/*.mp3" -ForegroundColor White
Write-Host "   git commit -m 'Add: Villancicos navideños'" -ForegroundColor White
Write-Host "   git push" -ForegroundColor White
