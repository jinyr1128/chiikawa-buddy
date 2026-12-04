// Keyboard activity only. Never request the input payload or inspect key codes.
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Windows.Forms;

sealed class Activity : NativeWindow {
  [StructLayout(LayoutKind.Sequential)]
  struct Device { public ushort page, usage; public uint flags; public IntPtr target; }
  [DllImport("user32.dll", SetLastError=true)]
  static extern bool RegisterRawInputDevices(Device[] devices, uint count, uint size);
  readonly Stopwatch clock = Stopwatch.StartNew();
  long last = -1800;
  bool Active(long now) { return now - last < 1800; }
  protected override void WndProc(ref Message m) {
    if (m.Msg == 0x00FF) last = clock.ElapsedMilliseconds;
    base.WndProc(ref m);
  }
  [STAThread]
  static int Main(string[] args) {
    if (args.Length != 1) return 1;
    Activity window = new Activity();
    window.CreateHandle(new CreateParams());
    var keyboard = new Device {page=1, usage=6, flags=0x100, target=window.Handle};
    if (!RegisterRawInputDevices(new[]{keyboard},1,(uint)Marshal.SizeOf(typeof(Device)))) return 2;
    if (args[0] == "--self-test") {
      if (window.Active(0)) return 3;
      window.last = 100;
      return window.Active(1899) && !window.Active(1900) ? 0 : 4;
    }
    using (var parent = Process.GetProcessById(int.Parse(args[0])))
    using (var timer = new Timer { Interval=250 }) {
      bool? previous = null;
      timer.Tick += delegate {
        if (parent.HasExited) { Application.ExitThread(); return; }
        bool active = window.Active(window.clock.ElapsedMilliseconds);
        if (previous == active) return;
        previous = active;
        try { Console.Write(active ? "1\n" : "0\n"); Console.Out.Flush(); }
        catch (System.IO.IOException) { Application.ExitThread(); }
      };
      timer.Start();
      Application.Run();
    }
    window.DestroyHandle();
    return 0;
  }
}
