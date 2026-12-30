package cafe.tableclub.wallet;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.splashscreen.SplashScreenViewProvider;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private final Handler main = new Handler(Looper.getMainLooper());
    private SplashScreenViewProvider launchOverlay;
    private boolean ready;
    private final Runnable timeout = this::releaseLaunch;

    // The system splash is an overlay. Never block WebView drawing while waiting
    // for its visual-state callback: the wallet must be able to paint underneath.
    void releaseLaunch() {
        ready = true;
        main.removeCallbacks(timeout);
        if (launchOverlay != null) {
            launchOverlay.remove();
            launchOverlay = null;
        }
    }

    @Override protected void onCreate(Bundle savedInstanceState) {
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        registerPlugin(WalletLaunch.class);
        registerPlugin(WalletFeedback.class);
        super.onCreate(savedInstanceState);
        splash.setOnExitAnimationListener(provider -> {
            launchOverlay = provider;
            if (ready || getBridge() == null) releaseLaunch();
            else main.postDelayed(timeout, 4000);
        });
        if (getBridge() != null) getBridge().getWebView().getSettings().setTextZoom(
            Math.round(100 * getResources().getConfiguration().fontScale));
    }

    @Override protected void onDestroy() {
        releaseLaunch();
        super.onDestroy();
    }
}
