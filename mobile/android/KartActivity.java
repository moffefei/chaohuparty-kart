package com.beiyoo.chaohukart;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.IOException;

public final class KartActivity extends Activity {
    // A fixed local origin for module loading and persistent Web Storage.
    private static final String HOME = "https://appassets.androidplatform.net/index.html";
    private FrameLayout screen;
    private WebView game;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        screen = new FrameLayout(this);
        screen.setBackgroundColor(0xff09182e);
        setContentView(screen);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            screen.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets pad = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.mandatorySystemGestures()
                    | WindowInsets.Type.ime());
                view.setPadding(pad.left, pad.top, pad.right, pad.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
        startGame();
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (!focused) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            controller.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    private void startGame() {
        screen.removeAllViews();
        game = new WebView(this);
        game.setBackgroundColor(0xff09182e);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setKeepScreenOn(true);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setGeolocationEnabled(false);
        settings.setUseWideViewPort(true);
        game.setWebViewClient(new GameClient());
        screen.addView(game);
        game.loadUrl(HOME);
    }

    private static boolean local(Uri uri) {
        return HOME.equals(uri.buildUpon().fragment(null).build().toString());
    }

    private final class GameClient extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            // Data URLs carry embedded textures, music and ES modules.
            Uri uri = request.getUrl();
            if ("data".equals(uri.getScheme())) return null;
            if (!local(uri)) return new WebResourceResponse("text/plain", "UTF-8", null);
            try {
                return new WebResourceResponse("text/html", "UTF-8", getAssets().open("index.html"));
            } catch (IOException e) {
                runOnUiThread(() -> retry(view));
                return new WebResourceResponse("text/plain", "UTF-8", null);
            }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (local(uri)) return false;
            if (request.isForMainFrame() && request.hasGesture() && "https".equals(uri.getScheme())
                    && uri.getHost() != null && !"appassets.androidplatform.net".equals(uri.getHost())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE));
                } catch (ActivityNotFoundException e) {
                    Toast.makeText(KartActivity.this, "未找到可打开资料的浏览器", Toast.LENGTH_SHORT).show();
                }
            }
            return true;
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            retry(view);
            return true;
        }
    }

    private void retry(WebView view) {
        if (view != game) return;
        releaseGame();
        Button button = new Button(this);
        button.setText("赛道加载中断，点此重新打开");
        button.setOnClickListener(v -> startGame());
        screen.addView(button, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));
    }

    private void goBack() {
        WebView view = game;
        if (view == null) { finish(); return; }
        view.evaluateJavascript("window.kartBack?.()", handled -> {
            if (game == view && !"true".equals(handled)) moveTaskToBack(true);
        });
    }

    @Override public void onBackPressed() { goBack(); }

    @Override protected void onPause() {
        if (game != null) {
            game.evaluateJavascript("window.kartSuspend?.()", null);
            game.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
    }

    private void releaseGame() {
        if (game == null) return;
        screen.removeView(game);
        game.destroy();
        game = null;
    }

    @Override protected void onDestroy() {
        releaseGame();
        super.onDestroy();
    }
}
