import { common } from '@kit.AbilityKit';
import { webview } from '@kit.ArkWeb';

const GAME_URL: string = 'resource://rawfile/index.html';

@Entry
@Component
struct Index {
  private controller: webview.WebviewController = new webview.WebviewController();
  @State failed: boolean = false;

  private host(): common.UIAbilityContext {
    return this.getUIContext().getHostContext() as common.UIAbilityContext;
  }

  async onPageHide(): Promise<void> {
    if (this.failed) {
      return;
    }
    try {
      await this.controller.runJavaScript('window.kartSuspend?.()');
    } catch {
      // The HTML visibility handler also catches system interruptions.
      console.warn('Game controller unavailable during suspension');
    }
  }

  onBackPress(): boolean {
    if (this.failed) {
      return false;
    }
    this.handleBack();
    return true;
  }

  private async handleBack(): Promise<void> {
    try {
      if (await this.controller.runJavaScript('window.kartBack?.() === true') === 'true') {
        return;
      }
    } catch {
      // An early back gesture may arrive before the controller is attached.
    }
    try {
      await this.host().moveAbilityToBackground();
    } catch {
      console.warn('Unable to move game to background');
    }
  }

  private navigate(request: WebResourceRequest): boolean {
    const url = request.getRequestUrl();
    if (url === GAME_URL || url.startsWith(GAME_URL + '#')) {
      return false;
    }
    // Only explicit taps on reference links can open another application.
    if (request.isMainFrame() && request.isRequestGesture() && url.startsWith('https://')) {
      this.host().openLink(url).catch(() => {
        this.getUIContext().getPromptAction().showToast({ message: '暂时无法打开资料链接' });
      });
    }
    return true;
  }

  build() {
    Stack() {
      if (this.failed) {
        Column({ space: 16 }) {
          Text('暂时无法打开赛道').fontSize(22).fontColor(Color.White).fontWeight(FontWeight.Bold)
          Text('请关闭其他应用后再试。').fontSize(16).fontColor(Color.White)
          Button('重新加载').height(48).fontColor('#09182E').backgroundColor('#FFDA89')
            .onClick(() => {
              this.controller = new webview.WebviewController();
              this.failed = false;
            })
        }.padding(16)
      } else {
        Web({ src: GAME_URL, controller: this.controller })
          .width('100%')
          .height('100%')
          .backgroundColor($r('app.color.night_blue'))
          .javaScriptAccess(true)
          .domStorageAccess(true)
          .fileAccess(false)
          .multiWindowAccess(false)
          .onOverrideUrlLoading((request: WebResourceRequest) => this.navigate(request))
          .onErrorReceive((event) => {
            if (event?.request.isMainFrame() && event.request.getRequestUrl().split('#')[0] === GAME_URL) {
              this.failed = true;
            }
          })
          .onRenderExited(() => {
            this.failed = true;
          })
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor($r('app.color.night_blue'))
  }
}
