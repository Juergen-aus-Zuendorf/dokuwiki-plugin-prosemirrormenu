<?php
/**
 * Pass the menu configuration and DokuWiki UI language to the browser extension.
 */
class action_plugin_prosemirrormenu extends DokuWiki_Action_Plugin
{
    public function register(Doku_Event_Handler $controller)
    {
        $controller->register_hook('DOKUWIKI_STARTED', 'AFTER', $this, 'addJSInfo');
    }

    public function addJSInfo(Doku_Event $event, $param)
    {
        global $JSINFO, $conf;
        $JSINFO['prosemirrormenu'] = array(
            'items' => (string)$this->getConf('items'),
            'lang' => isset($conf['lang']) ? (string)$conf['lang'] : 'en'
        );
    }
}
