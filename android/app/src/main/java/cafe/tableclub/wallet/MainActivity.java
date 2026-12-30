package cafe.tableclub.wallet;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    boolean walletReady;

    @Override
    protected void onCreate(android.os.Bundle savedInstanceState) {
        androidx.core.splashscreen.SplashScreen splash = androidx.core.splashscreen.SplashScreen.installSplashScreen(this);
        long deadline = android.os.SystemClock.uptimeMillis() + 4000;
        registerPlugin(WalletLaunch.class);
        registerPlugin(WalletFeedback.class);
        super.onCreate(savedInstanceState);
        splash.setKeepOnScreenCondition(() -> !walletReady && android.os.SystemClock.uptimeMillis() < deadline);
        if (getBridge() != null) getBridge().getWebView().getSettings().setTextZoom(
            Math.round(100 * getResources().getConfiguration().fontScale));
    }
}
