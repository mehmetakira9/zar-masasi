// Kültivasyon Blokları — Windows başlatıcısı
// Oyunu Microsoft Edge (yoksa Google Chrome) "uygulama penceresi" modunda,
// adres çubuğu ve sekmeler olmadan, kendi ayrı profiliyle açar.
// Derleme: derle.cmd
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Kültivasyon Blokları")]
[assembly: AssemblyProduct("Kültivasyon Blokları")]
[assembly: AssemblyDescription("Beş element blokları ve Yıldırım Sınavı ile kültivasyon bulmacası")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

static class KultivasyonBloklari
{
    [STAThread]
    static void Main()
    {
        string root = AppDomain.CurrentDomain.BaseDirectory;
        string html = Path.Combine(root, "bloklar", "index.html");
        if (!File.Exists(html))
        {
            MessageBox.Show("bloklar\\index.html bulunamadı.\nZIP dosyasının tamamını aynı klasöre çıkarıp tekrar dene.",
                "Kültivasyon Blokları", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return;
        }
        string url = new Uri(html).AbsoluteUri;
        string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "KultivasyonBloklari", "Profil");
        try { Directory.CreateDirectory(profile); } catch { }

        string browser = FindBrowser();
        if (browser == null)
        {
            Process.Start(new ProcessStartInfo(html) { UseShellExecute = true });
            return;
        }
        string args = "--app=\"" + url + "\" --user-data-dir=\"" + profile + "\" --window-size=1200,900 " +
                      "--autoplay-policy=no-user-gesture-required " +
                      "--no-first-run --no-default-browser-check --disable-features=msEdgeSidebarV2,msHubApps";
        Process.Start(new ProcessStartInfo(browser, args) { UseShellExecute = false });
    }

    static string FindBrowser()
    {
        string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
        string pf = Environment.GetEnvironmentVariable("ProgramW6432") ?? Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
        string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string[] candidates = {
            Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(pf,   @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(local,@"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(pf,   @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(local,@"Google\Chrome\Application\chrome.exe")
        };
        foreach (var c in candidates) if (File.Exists(c)) return c;
        return null;
    }
}
