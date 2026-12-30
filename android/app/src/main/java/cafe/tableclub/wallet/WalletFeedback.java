package cafe.tableclub.wallet;

import android.os.Build;
import android.view.HapticFeedbackConstants;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** View feedback respects Android touch-feedback settings without a vibrate permission. */
@CapacitorPlugin(name = "WalletFeedback")
public class WalletFeedback extends Plugin {
    @PluginMethod
    public void pulse(PluginCall call) {
        String event = call.getString("event", "tick");
        int kind = HapticFeedbackConstants.CLOCK_TICK;
        if (Build.VERSION.SDK_INT >= 30) {
            if ("success".equals(event)) kind = HapticFeedbackConstants.CONFIRM;
            if ("error".equals(event)) kind = HapticFeedbackConstants.REJECT;
        }
        final int feedback = kind;
        getActivity().runOnUiThread(() -> {
            getBridge().getWebView().performHapticFeedback(feedback);
            call.resolve();
        });
    }
}
