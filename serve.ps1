$ErrorActionPreference = "Stop"

$root = [IO.Path]::GetFullPath($PSScriptRoot)
$rootPrefix = $root.TrimEnd('\') + '\'
$address = "http://127.0.0.1:8765/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($address)

try {
  $listener.Start()
  Write-Host "Birthday PWA available at $($address)index.html"
  Write-Host "Press Ctrl+C to stop the local server."

  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $response = $context.Response

    try {
      if ($context.Request.HttpMethod -ne "GET" -and $context.Request.HttpMethod -ne "HEAD") {
        $response.StatusCode = 405
        continue
      }

      $relativePath = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart('/'))
      if ([string]::IsNullOrWhiteSpace($relativePath)) {
        $relativePath = "index.html"
      }

      $filePath = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $relativePath))
      if (-not $filePath.StartsWith($rootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
        $response.StatusCode = 403
        continue
      }

      if (-not (Test-Path -LiteralPath $filePath -PathType Leaf)) {
        $response.StatusCode = 404
        continue
      }

      $extension = [IO.Path]::GetExtension($filePath).ToLowerInvariant()
      $response.ContentType = switch ($extension) {
        ".html" { "text/html; charset=utf-8" }
        ".css" { "text/css; charset=utf-8" }
        ".js" { "application/javascript; charset=utf-8" }
        ".json" { "application/json; charset=utf-8" }
        ".webmanifest" { "application/manifest+json" }
        ".mp4" { "video/mp4" }
        ".jpg" { "image/jpeg" }
        ".jpeg" { "image/jpeg" }
        ".png" { "image/png" }
        ".svg" { "image/svg+xml" }
        ".webp" { "image/webp" }
        ".ico" { "image/x-icon" }
        default { "application/octet-stream" }
      }
      $response.Headers.Add("X-Content-Type-Options", "nosniff")

      $fileStream = [IO.File]::OpenRead($filePath)
      try {
        $fileLength = $fileStream.Length
        $start = [long]0
        $end = $fileLength - 1
        $rangeHeader = $context.Request.Headers["Range"]
        $partial = -not [string]::IsNullOrWhiteSpace($rangeHeader)

        if ($partial) {
          if ($rangeHeader -notmatch '^bytes=(\d*)-(\d*)$' -or ($Matches[1] -eq "" -and $Matches[2] -eq "")) {
            $response.StatusCode = 416
            $response.Headers.Add("Content-Range", "bytes */$fileLength")
            continue
          }

          if ($Matches[1] -eq "") {
            $suffixLength = [long]$Matches[2]
            if ($suffixLength -le 0) {
              $response.StatusCode = 416
              $response.Headers.Add("Content-Range", "bytes */$fileLength")
              continue
            }
            $start = [Math]::Max([long]0, $fileLength - $suffixLength)
          }
          else {
            $start = [long]$Matches[1]
            if ($Matches[2] -ne "") {
              $end = [long]$Matches[2]
            }
          }

          if ($fileLength -eq 0 -or $start -ge $fileLength -or $end -lt $start) {
            $response.StatusCode = 416
            $response.Headers.Add("Content-Range", "bytes */$fileLength")
            continue
          }

          $end = [Math]::Min($end, $fileLength - 1)
          $response.StatusCode = 206
          $response.Headers.Add("Content-Range", "bytes $start-$end/$fileLength")
        }

        $response.Headers.Add("Accept-Ranges", "bytes")
        $response.ContentLength64 = $end - $start + 1
        try {
          if ($context.Request.HttpMethod -eq "GET") {
            if ($partial) {
              [void]$fileStream.Seek($start, [IO.SeekOrigin]::Begin)
              $buffer = New-Object byte[] 65536
              $remaining = $response.ContentLength64
              while ($remaining -gt 0) {
                $readCount = $fileStream.Read($buffer, 0, [int][Math]::Min($buffer.Length, $remaining))
                if ($readCount -eq 0) {
                  break
                }
                $response.OutputStream.Write($buffer, 0, $readCount)
                $remaining -= $readCount
              }
            }
            else {
              $fileStream.CopyTo($response.OutputStream)
            }
          }
        }
        catch [System.Net.HttpListenerException] {
          # Browsers cancel media requests when leaving a video tab.
        }
      }
      finally {
        $fileStream.Dispose()
      }
    }
    finally {
      $response.Close()
    }
  }
}
finally {
  if ($listener.IsListening) {
    $listener.Stop()
  }
  $listener.Close()
}
