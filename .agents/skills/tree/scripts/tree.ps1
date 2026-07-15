param (
    # [Parameter (파라미터)]: 스크립트에 넘겨줄 입력값 정의
    [string]$Path = ".",        # 시작 경로 (기본값: 현재 폴더)
    [int]$Depth = 3,            # 최대 탐색 깊이 (기본값: 3단계)
    [string[]]$Exclude = @("node_modules", ".git", "dist", ".next", "__pycache__")
)

# 재귀 함수 (비유: 러시아 전통 인형 마트로시카처럼 함수 안에서 자기 자신을 호출)
function Show-Tree {
    param(
        [string]$CurrentPath,
        [int]$CurrentDepth,
        [string]$Prefix
    )

    if ($CurrentDepth -gt $Depth) { return }

    # 지정된 폴더나 파일을 필터링해서 가져오기
    $items = Get-ChildItem -Path $CurrentPath |
        Where-Object {
            $name = $_.Name
            -not ($Exclude -contains $name)
        }

    $count = $items.Count
    for ($i = 0; $i -lt $count; $i++) {
        $item = $items[$i]
        $isLast = ($i -eq ($count - 1))

        # 마지막 항목인지에 따라 트리 모양 결정
        $connector = if ($isLast) { "└── " } else { "├── " }
        Write-Host "$($Prefix)$($connector)$($item.Name)"

        # 만약 폴더(Directory)라면 안쪽도 탐색 (재귀 호출)
        if ($item.PSIsContainer) {
            if ($isLast) { $newPrefix = "$Prefix    " } else { $newPrefix = "$Prefix│   " }
            Show-Tree -CurrentPath $item.FullName -CurrentDepth ($CurrentDepth + 1) -Prefix $newPrefix
        }
    }
}

# 메인 실행 시작점
$rootName = Split-Path -Leaf (Resolve-Path $Path)
Write-Host "$rootName/"
Show-Tree -CurrentPath (Resolve-Path $Path) -CurrentDepth 1 -Prefix ""
