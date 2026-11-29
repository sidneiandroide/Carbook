package br.carbook.app;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.webkit.*;
import android.view.View;
import android.view.WindowInsets;
import android.os.Build;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> pendingFiles;
    private String pendingBackup;
    private static final int PICK_FILE = 42, SAVE_BACKUP = 43;
    private static final String APP_URL = "file:///android_asset/index.html";

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        if (saved != null) pendingBackup = saved.getString("pendingBackup");
        web = new WebView(this);
        web.setBackgroundColor(0xff111216);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(true);
        web.getSettings().setAllowFileAccessFromFileURLs(false);
        web.getSettings().setAllowUniversalAccessFromFileURLs(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                android.util.Log.i("CarBookTest", "Page loaded: " + url);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // The native bridge is available only to the packaged application.
                return !APP_URL.equals(request.getUrl().toString());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage message) {
                android.util.Log.i("CarBookTest", "WebView console: " + message.message() + " line " + message.lineNumber());
                return true;
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingFiles != null) pendingFiles.onReceiveValue(null);
                pendingFiles = callback;
                try {
                    startActivityForResult(params.createIntent().addCategory(Intent.CATEGORY_OPENABLE), PICK_FILE);
                } catch (Exception e) {
                    pendingFiles.onReceiveValue(null);
                    pendingFiles = null;
                    Toast.makeText(MainActivity.this, "Não foi possível abrir o seletor de arquivos.", Toast.LENGTH_LONG).show();
                }
                return true;
            }
        });
        web.addJavascriptInterface(new BackupBridge(), "CarBookAndroid");
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xff111216);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        getWindow().getDecorView().setSystemUiVisibility(0);
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets safe = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return insets;
            }
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        setContentView(root);
        root.requestApplyInsets();
        web.loadUrl(APP_URL);
    }

    public class BackupBridge {
        @JavascriptInterface public String loadState() {
            return getSharedPreferences("carbook-data", MODE_PRIVATE).getString("motorlife001", "");
        }
        @JavascriptInterface public boolean saveState(String json) {
            if (json == null || json.length() > 8 * 1024 * 1024) return false;
            // Synchronous disk commit protects even an immediate process stop/update.
            return getSharedPreferences("carbook-data", MODE_PRIVATE).edit().putString("motorlife001", json).commit();
        }

        @JavascriptInterface public void exportBackup(String json) {
            if (json == null || json.length() > 8 * 1024 * 1024) return;
            runOnUiThread(() -> {
                if (pendingBackup != null) return;
                pendingBackup = json;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
                    .putExtra(Intent.EXTRA_TITLE, "CarBook_backup.json");
                try { startActivityForResult(intent, SAVE_BACKUP); }
                catch (Exception e) { pendingBackup = null; Toast.makeText(MainActivity.this, "Não foi possível salvar o backup.", Toast.LENGTH_LONG).show(); }
            });
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == PICK_FILE && pendingFiles != null) {
            pendingFiles.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            pendingFiles = null;
        }
        if (request == SAVE_BACKUP) {
            if (result == RESULT_OK && data != null && data.getData() != null && pendingBackup != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "wt")) {
                    if (out == null) throw new java.io.IOException("No output stream");
                    out.write(pendingBackup.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this, "Backup salvo.", Toast.LENGTH_SHORT).show();
                } catch (Exception e) { Toast.makeText(this, "Não foi possível salvar o backup.", Toast.LENGTH_LONG).show(); }
            }
            pendingBackup = null;
        }
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (pendingBackup != null) out.putString("pendingBackup", pendingBackup);
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("(()=>{if(dlg.open){dlg.close();return 'closed'}if(page!==0){go(0);return 'home'}return 'exit'})()", result -> {
            if ("\"exit\"".equals(result)) moveTaskToBack(true);
        });
    }
    @Override protected void onDestroy() {
        if (pendingFiles != null) pendingFiles.onReceiveValue(null);
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
