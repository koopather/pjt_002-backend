<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Mother's Safety Monitor - Main</title>
  
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  
  <!-- Pretendard Font -->
  <link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
  
  <!-- SVG Icons (Heroicons) -->
  <script src="https://unpkg.com/feather-icons"></script>

  <!-- Tailwind Config mapped to Layer 1 (BASE) -->
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Pretendard', 'sans-serif'],
          },
          colors: {
            primary: '#005088',
            safe: '#11CAA0',
            alert: '#D30005',
            canvas: '#F4F4F4',
            surface: '#ffffff',
            ink: '#1A1A1A',
            mute: '#707072',
          },
          borderRadius: {
            'md': '16px',
            'full': '9999px',
          }
        }
      }
    }
  </script>
</head>
<body class="bg-gray-200 flex justify-center items-center h-screen m-0">

  <!-- Mobile App Container -->
  <div class="relative w-full max-w-[400px] h-[800px] max-h-screen bg-canvas overflow-hidden shadow-2xl flex flex-col font-sans">
    
    <!-- Top Nav (Layer 2 & 3) -->
    <header class="h-[56px] bg-surface flex items-center justify-between px-4 border-b border-canvas shrink-0 z-20">
      <div class="w-6"></div> <!-- Spacer for centering -->
      <h1 class="text-ink text-[16px] font-semibold">Mother's Home</h1>
      <button class="text-ink">
        <i data-feather="settings" class="w-5 h-5"></i>
      </button>
    </header>

    <!-- Main Scrollable Content -->
    <main class="flex-1 overflow-y-auto pb-24">
      
      <!-- Hero Section (Layer 3) -->
      <div class="p-4 pb-0">
        <div class="relative w-full aspect-video rounded-md overflow-hidden bg-gray-300 shadow-sm">
          <!-- Sample Cozy Living Room Image -->
          <img src="https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?q=80&w=800&auto=format&fit=crop" alt="Living Room" class="w-full h-full object-cover">
          
          <!-- Overlay Badge -->
          <div class="absolute bottom-3 left-3 bg-surface px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
            <span class="text-[10px]">🟢</span>
            <span class="text-ink text-[12px] font-medium">Live Monitoring</span>
          </div>
        </div>
      </div>

      <!-- Status Highlight & Activity List Wrapped in Surface Card -->
      <div class="p-4 space-y-4">
        
        <!-- Status Highlight -->
        <section class="bg-surface rounded-md p-5 shadow-sm">
          <h2 class="text-safe text-[28px] font-semibold tracking-tight">SAFE</h2>
          <p class="text-mute text-[12px] mt-1">Last Activity: Living Room (2 mins ago)</p>
          
          <!-- 1px hairline divider -->
          <div class="h-px bg-canvas my-4 w-full"></div>

          <!-- Activity List (Layer 3) -->
          <div>
            <h3 class="text-ink text-[16px] font-semibold mb-3">Today's Activity</h3>
            <ul class="flex flex-col">
              
              <!-- List Item 1 -->
              <li class="flex items-center gap-4 py-3 border-b border-canvas">
                <div class="w-10 h-10 bg-canvas rounded-full flex items-center justify-center text-[18px]">
                  🧊
                </div>
                <div class="flex-1">
                  <p class="text-ink text-[16px] font-medium">Kitchen</p>
                  <p class="text-mute text-[12px]">10:30 AM</p>
                </div>
                <i data-feather="chevron-right" class="text-mute w-4 h-4"></i>
              </li>

              <!-- List Item 2 -->
              <li class="flex items-center gap-4 py-3 border-b border-canvas">
                <div class="w-10 h-10 bg-canvas rounded-full flex items-center justify-center text-[18px]">
                  🛏️
                </div>
                <div class="flex-1">
                  <p class="text-ink text-[16px] font-medium">Bedroom</p>
                  <p class="text-mute text-[12px]">09:15 AM</p>
                </div>
                <i data-feather="chevron-right" class="text-mute w-4 h-4"></i>
              </li>
              
            </ul>
          </div>
        </section>

      </div>
    </main>

    <!-- Floating Action Button (FAB) -->
    <button class="absolute bottom-[80px] right-4 w-14 h-14 bg-safe rounded-full shadow-lg flex items-center justify-center text-white z-20 hover:opacity-90 active:scale-95 transition-all">
      <i data-feather="phone" class="w-6 h-6 fill-current"></i>
    </button>

    <!-- Bottom Navigation (Layer 2 & 3) -->
    <nav class="absolute bottom-0 w-full h-[64px] bg-surface border-t border-canvas flex items-center justify-around z-30 px-2 pb-2">
      <!-- Tab 1: Home (Active) -->
      <button class="flex flex-col items-center gap-1 text-safe pt-2">
        <i data-feather="home" class="w-5 h-5"></i>
        <span class="text-[12px] font-medium">Home</span>
      </button>
      
      <!-- Tab 2: History (Inactive) -->
      <button class="flex flex-col items-center gap-1 text-mute pt-2 hover:text-primary transition-colors">
        <i data-feather="clock" class="w-5 h-5"></i>
        <span class="text-[12px]">History</span>
      </button>
      
      <!-- Tab 3: Profile (Inactive) -->
      <button class="flex flex-col items-center gap-1 text-mute pt-2 hover:text-primary transition-colors">
        <i data-feather="user" class="w-5 h-5"></i>
        <span class="text-[12px]">Profile</span>
      </button>
    </nav>

  </div>

  <script>
    feather.replace(); // Initialize SVG icons
  </script>
</body>
</html>