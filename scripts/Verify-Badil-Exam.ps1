param(
    [string]$ApiBase = "http://localhost:5269"
)

$ErrorActionPreference = "Stop"
$ApiBase = $ApiBase.TrimEnd('/')

function Invoke-Api {
    param(
        [string]$Method,
        [string]$Path,
        [object]$Body = $null,
        [string]$Token = $null
    )

    $headers = @{}
    if ($Token) { $headers.Authorization = "Bearer $Token" }
    $params = @{
        Method = $Method
        Uri = "$ApiBase$Path"
        Headers = $headers
    }
    if ($null -ne $Body) {
        $params.ContentType = "application/json"
        $params.Body = ($Body | ConvertTo-Json -Depth 8)
    }
    return Invoke-RestMethod @params
}

Write-Host "[1/6] Checking API health..." -ForegroundColor Cyan
$health = Invoke-Api -Method GET -Path "/health"
if ($health.status -and $health.status -ne "Healthy") { throw "API health is not Healthy." }

Write-Host "[2/6] Logging in as Factory One (buyer)..." -ForegroundColor Cyan
$buyer = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = "factory1@example.com"; password = "Factory@123" }
if (-not $buyer.token) { throw "Buyer login did not return a JWT token." }

Write-Host "[3/6] Finding the seeded PET listing..." -ForegroundColor Cyan
$listings = Invoke-Api -Method GET -Path "/api/mvp/listings"
$listing = $listings | Where-Object { $_.materialType -eq "Recycled PET Flakes" -and $_.status -eq "Available" -and $_.quantity -ge 1 } | Select-Object -First 1
if (-not $listing) { throw "No requestable Recycled PET Flakes listing remains. Reset/seed the database and retry." }

Write-Host "[4/6] Submitting a 1 kg purchase request..." -ForegroundColor Cyan
$newRequest = Invoke-Api -Method POST -Path "/api/mvp/requests" -Token $buyer.token -Body @{
    listingId = $listing.id
    quantity = 1
    agreedPrice = [decimal]$listing.suggestedPrice
    message = "Automated practical-exam smoke test"
    isSampleRequest = $true
}
if (-not $newRequest.id) { throw "Request creation did not return an ID." }

Write-Host "[5/6] Logging in as Factory Two (seller) and accepting the request..." -ForegroundColor Cyan
$seller = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = "factory2@example.com"; password = "Factory@123" }
$incoming = Invoke-Api -Method GET -Path "/api/mvp/requests?scope=incoming" -Token $seller.token
$created = $incoming | Where-Object { $_.id -eq $newRequest.id } | Select-Object -First 1
if (-not $created) { throw "Seller could not see the incoming request." }
$decision = Invoke-Api -Method PATCH -Path "/api/mvp/requests/$($newRequest.id)/decision" -Token $seller.token -Body @{ decision = "Accepted" }
if ($decision.status -ne "Accepted") { throw "Seller acceptance did not persist." }

Write-Host "[6/6] Verifying buyer sees Accepted..." -ForegroundColor Cyan
$outgoing = Invoke-Api -Method GET -Path "/api/mvp/requests?scope=outgoing" -Token $buyer.token
$verified = $outgoing | Where-Object { $_.id -eq $newRequest.id -and $_.status -eq "Accepted" } | Select-Object -First 1
if (-not $verified) { throw "Buyer does not see the accepted status." }

Write-Host "PASS: Auth, marketplace, request creation, seller acceptance, and persisted status all worked." -ForegroundColor Green
Write-Host "The smoke test accepted a 1 kg request and reduced the demo PET listing quantity by 1 kg."
