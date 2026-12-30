package cafe.tableclub.wallet;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(WalletFeedback.class);
        super.onCreate(savedInstanceState);
        if (getBridge() != null) getBridge().getWebView().getSettings().setTextZoom(
            Math.round(100 * getResources().getConfiguration().fontScale));
    }
}
