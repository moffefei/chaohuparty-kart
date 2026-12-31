// Host-side Java 17 build tool. Never compiled into the APK.
import com.android.apksig.ApkSigner;
import com.android.apksig.ApkVerifier;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.cert.X509Certificate;
import java.util.List;

class Sign {
    public static void main(String[] args) throws Exception {
        Path keys = Path.of(args[0]);
        char[] password = Files.readString(keys.resolve("password")).strip().toCharArray();
        KeyStore store = KeyStore.getInstance(keys.resolve("kart.p12").toFile(), password);
        X509Certificate cert = (X509Certificate) store.getCertificate("kart");
        cert.checkValidity();
        var signer = new ApkSigner.SignerConfig.Builder("kart",
            (PrivateKey) store.getKey("kart", password), List.of(cert)).build();
        File result = new File(args[2]);
        new ApkSigner.Builder(List.of(signer))
            .setInputApk(new File(args[1])).setOutputApk(result)
            .setV1SigningEnabled(false).setV2SigningEnabled(true)
            .setV3SigningEnabled(true).setV4SigningEnabled(false)
            .setDebuggableApkPermitted(false)
            .build().sign();
        var check = new ApkVerifier.Builder(result).build().verify();
        if (!check.isVerified() || !check.isVerifiedUsingV2Scheme() ||
            !check.isVerifiedUsingV3Scheme() || !check.getSignerCertificates().equals(List.of(cert))) {
            throw new IllegalStateException("APK signing verification failed " + check.getAllErrors());
        }
        System.out.println("Verified APK signatures v2 and v3");
    }
}
