# CUBE
The CUBE is the Blocks based IDE for creating Games &amp; Animations, Programming the microcontroller  

# updating nodejs and npm to the latest version on linux
- sudo sudo dnf install curl
- curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.38.0/install.sh | bash
- close and then ropen the command prompt and enter
- source ~/.bashrc
- nvm --version
- nvm install (version of nodejs we want to install without starting with V)

 # Scratch-gui library
- npm istall (inside scratch gui folde)
- BUILD_MODE=dist npm run build



# Asset fetching
- scratch-desktop-develop link
- https://github.com/scratchfoundation/scratch-desktop
- npm install
- npm run fetch (then copy the asset folder to the one on scratch gui at cratch-gui/static/assets)


# UI Costomizing
- scratch-gui/src/playground/render-gui.jsx line 79(comment "showcomingsoon") , line 11(put the mitzkits web address) line 82 comment
- scratch-gui/src/playground/render-gui.jsx line 78(comment "backpackVisible") ,
- scratch-gui/src/playground/index.ejs line 17( adding static/cubeicon.png icon ".ico" to the scratch-gui-develop/static folder and redirect the adress on line 17 ) 
- scratch-gui/src/components/menu-bar/menu-bar.jsx line 88 (on the same directory,adding mitzkits logo and on line 88 point it to the mitzkits logo)



# scratch-gui/src/lib/storage.js
- scratch-gui/src/lib/storage.js line 32 we direct the sounds to the asset folder that will be created after build (./static/assets/) .
- scratch-gui/src/lib/storage.js line 62 remove "get" and replace (/internalapi/asset/) with (/)

# build/lib.min.js
- BUILD_MODE=dist npm run build (re build after above modifications)
- on build folder,go to lib.min.js and serch for cdn.assets and replace it with (./static/assets/) a link to static assets and remove the (get)
- on build folder,go to lib.min.js and serch for assets.scratch (assetHost) and replace it (https://assets.scratch.mit.edu) with (./static/assets) a link to static assets..
- on build folder,go to lib.min.js and serch for scratch proj  and replace Scratch with MitzBlocks
- on build folder,index.html (change the title to "MitzBlocks")

# http-server
- npm install -g http-server (install http server)
- http-server (run that command inside the buil folder so that the sound will load)

# building the app using electronforge
- https://www.electronforge.io/core-concepts/build-lifecycle
- https://www.electronforge.io/config/makers/deb
- https://www.electronforge.io/config/makers/appx
- https://www.electronforge.io/config/makers/dmg

# certificate to be used on windows store

## https://www.ssl.com/how-to/create-a-pfx-p12-certificate-file-using-openssl/?form=MG0AV3

- Step-by-Step Guide to Generate a .pfx File
Obtain Your Certificate and Private Key: You'll need your certificate file (usually with a .crt or .pem extension) and your private key file (.key).

- Install OpenSSL: If you don't already have OpenSSL installed on your system, you'll need to install it. OpenSSL is a powerful tool for managing certificates and keys1.

- Open Command Prompt: Open the command prompt on your Windows PC.

- Navigate to Your Certificate Directory: Use the cd command to navigate to the directory where your certificate and private key files are located.

Generate the .pfx File: Run the following OpenSSL command to create the .pfx file:
openssl pkcs12 -export -out certificate.pfx -inkey privateKey.key -in certificate.crt -certfile intermediateCerts.crt

Replace certificate.pfx with the desired name for your .pfx file.

Replace privateKey.key with the path to your private key file.

Replace certificate.crt with the path to your certificate file.

Replace intermediateCerts.crt with the path to any intermediate certificates, if applicable


- Set a Password: You'll be prompted to set a password for the .pfx file. Make sure to remember this password as you'll need it when using the .pfx file.

- Verify the .pfx File: After the command completes, you should have a .pfx file in the specified directory. You can verify its contents using OpenSSL or by importing it into a certificate management tool.




# DesktopApp-cublocks
IDE for both Games &amp; Animations Development as well as physical computing from 3+Age
# Permission to the folder
- sudo chmod 777 /file name

# Here are the complete file changes needed to add the Pie menu:
1. # src/reducers/menus.js

# Add with other menu constants
const MENU_PIE = 'pieMenu';

# Add to rootMenu configuration
const rootMenu = new Menu('root')
    // ... existing menus
    .addChild(new Menu(MENU_PIE))  // Add this line
    // ... rest of menus

# Add to initialState
const initialState = {
    // ... existing states
    [MENU_PIE]: false
};

# Add action creators at bottom (with others)
const openPieMenu = () => openMenu(MENU_PIE);
const closePieMenu = () => closeMenu(MENU_PIE);
const pieMenuOpen = state => state.scratchGui.menus[MENU_PIE];

# Add to exports
export {
    // ... existing exports
    openPieMenu,
    closePieMenu,
    pieMenuOpen
};

2. # src/components/menu-bar/icon--pie.svg (new file)

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
  <path d="M12 2a10 10 0 0110 10 10 10 0 01-10 10A10 10 0 012 12 10 10 0 0112 2m0 2a8 8 0 00-8 8 8 8 0 008 8 8 8 0 008-8 8 8 0 00-8-8m-1 1h1.5v3.27l2.45 1.44-.75 1.3L11 9V5m-4.46 3.11l1.15-.38 1.46 4.34-1.15.38-1.46-4.34m8.43 2.11c.17-.64.03-1.17-.32-1.58-.38-.43-.95-.6-1.65-.5-.67.1-1.33.46-1.85 1.05-.53.6-.86 1.33-.96 2.1-.1.77.04 1.45.42 1.93.38.47.95.63 1.65.53.7-.1 1.36-.47 1.87-1.07.52-.61.84-1.35.94-2.12l-1.1-.24m-9.16 3.67l1.16-.31.64 2.38-1.16.31-.64-2.38z"/>
</svg>

3. src/components/menu-bar/menu-bar.jsx

# Add with other imports
import {
    openPieMenu,
    closePieMenu,
    pieMenuOpen
} from '../../reducers/menus';
import pieIcon from './icon--pie.svg';

# Add to mapStateToProps
const mapStateToProps = (state, ownProps) => ({
    // ... existing mappings
    pieMenuOpen: pieMenuOpen(state),
    // ... rest
});

# Add to mapDispatchToProps
const mapDispatchToProps = dispatch => ({
    // ... existing actions
    onClickPie: () => dispatch(openPieMenu()),
    onRequestClosePie: () => dispatch(closePieMenu()),
    // ... rest
});

# Add to render() with other main menus if you are using an icon
<div
    className={classNames(styles.menuBarItem, styles.hoverable, {
        [styles.active]: this.props.pieMenuOpen
    })}
    onMouseUp={this.props.onClickPie}
>
    <img src={pieIcon} alt="" />
    <span className={styles.collapsibleLabel}>
        <FormattedMessage
            defaultMessage="Pie"
            description="Text for pie dropdown menu"
            id="gui.menuBar.pie"
        />
    </span>
    <img src={dropdownCaret} alt="" />
    <MenuBarMenu
        className={classNames(styles.menuBarMenu)}
        open={this.props.pieMenuOpen}
        place={this.props.isRtl ? 'left' : 'right'}
        onRequestClose={this.props.onRequestClosePie}
    >
        <MenuSection>
            <MenuItem
                isRtl={this.props.isRtl}
                onClick={() => {
                    console.log('Apple pie selected');
                    this.props.onRequestClosePie();
                }}
            >
                <FormattedMessage
                    defaultMessage="Apple Pie"
                    description="First option in pie menu"
                    id="gui.menuBar.pieApple"
                />
            </MenuItem>
            <MenuItem
                isRtl={this.props.isRtl}
                onClick={() => {
                    console.log('Cherry pie selected');
                    this.props.onRequestClosePie();
                }}
            >
                <FormattedMessage
                    defaultMessage="Cherry Pie"
                    description="Second option in pie menu"
                    id="gui.menuBar.pieCherry"
                />
            </MenuItem>
        </MenuSection>
    </MenuBarMenu>
</div>

## if you are not using an icon 
// Remove this import since we won't use the icon
// import pieIcon from './icon--pie.svg';

// Update the menu item JSX (remove the img tag for pieIcon):
<div
    className={classNames(styles.menuBarItem, styles.hoverable, {
        [styles.active]: this.props.pieMenuOpen
    })}
    onMouseUp={this.props.onClickPie}
>
    <span className={styles.collapsibleLabel}>
        <FormattedMessage
            defaultMessage="Pie"
            description="Text for pie dropdown menu"
            id="gui.menuBar.pie"
        />
    </span>
    <img src={dropdownCaret} alt="" />
    <MenuBarMenu
        className={classNames(styles.menuBarMenu)}
        open={this.props.pieMenuOpen}
        place={this.props.isRtl ? 'left' : 'right'}
        onRequestClose={this.props.onRequestClosePie}
    >
        <MenuSection>
            <MenuItem
                isRtl={this.props.isRtl}
                onClick={() => {
                    console.log('Apple pie selected');
                    this.props.onRequestClosePie();
                }}
            >
                <FormattedMessage
                    defaultMessage="Apple Pie"
                    description="First option in pie menu"
                    id="gui.menuBar.pieApple"
                />
            </MenuItem>
            <MenuItem
                isRtl={this.props.isRtl}
                onClick={() => {
                    console.log('Cherry pie selected');
                    this.props.onRequestClosePie();
                }}
            >
                <FormattedMessage
                    defaultMessage="Cherry Pie"
                    description="Second option in pie menu"
                    id="gui.menuBar.pieCherry"
                />
            </MenuItem>
        </MenuSection>
    </MenuBarMenu>
</div>

# Add to PropTypes
MenuBar.propTypes = {
    // ... existing propTypes
    pieMenuOpen: PropTypes.bool,
    onClickPie: PropTypes.func,
    onRequestClosePie: PropTypes.func
};

4. # Translation Files (e.g., src/lib/libraries/decks/translations/en.json)

{
  "gui.menuBar.pie": "Pie",
  "gui.menuBar.pieApple": "Apple Pie",
  "gui.menuBar.pieCherry": "Cherry Pie"
}