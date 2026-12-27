package io.github.bteoh99.trailmark;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // The notification permission is now requested from the page when a hike starts
        // (see NotifPlugin), instead of here while the app is still launching.
        registerPlugin(NotifPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
