/** @param {string} file */
export function windowsBoardCommand(file) {
  return {
    argv: ['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', String.raw`
      $ErrorActionPreference = 'Stop'
      $board = [IO.Path]::GetFullPath($env:TWOCMD_BOARD_FILE)
      $browser = @(
        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
        "$([Environment]::GetEnvironmentVariable('ProgramFiles(x86)'))\Microsoft\Edge\Application\msedge.exe"
        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
      ) | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
      if ($browser) {
        Start-Process -FilePath $browser -ArgumentList @('--new-tab', [Uri]::new($board).AbsoluteUri)
      } else {
        Start-Process -FilePath $board
      }
    `],
    env: { TWOCMD_BOARD_FILE: file },
  }
}
