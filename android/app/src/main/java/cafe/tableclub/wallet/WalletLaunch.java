package cafe.tableclub.wallet;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WalletLaunch")
public class WalletLaunch extends Plugin {
    @PluginMethod
    public void ready(PluginCall call) {
        getActivity().runOnUiThread(() -> getBridge().getWebView().postVisualStateCallback(1,
            new android.webkit.WebView.VisualStateCallback() {
                @Override public void onComplete(long id) {
                    ((MainActivity) getActivity()).walletReady = true;
                    call.resolve();
                }
            }));
    }
}
