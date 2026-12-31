import { UIAbility } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';

export default class EntryAbility extends UIAbility {
  async onWindowStageCreate(stage: window.WindowStage): Promise<void> {
    try {
      const main = stage.getMainWindowSync();
      // The system insets ArkWeb on either axis after rotation.
      await main.setWindowLayoutFullScreen(false);
      await main.setWindowSystemBarProperties({
        statusBarColor: '#09182E',
        statusBarContentColor: '#FFFFFF',
        navigationBarColor: '#09182E',
        navigationBarContentColor: '#FFFFFF'
      });
    } catch {
      // A floating window can reject bar styling. Keep loading the game.
      console.warn('Using default system bars');
    }
    try {
      await stage.loadContent('pages/Index');
    } catch {
      console.error('Unable to create the game window');
    }
  }
}
