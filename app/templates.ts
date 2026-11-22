import * as Handlebars from 'handlebars/dist/handlebars';
import './lib/handlebars-utils';

import {toLonLat} from 'ol/proj';
import {format} from 'ol/coordinate';
import { gmapUrl, colorCode } from './common';

Handlebars.registerHelper('isdefined', function (value) {
  return value !== undefined;
});

Handlebars.registerHelper('undefined', function (value) {
  return value === undefined;
});

Handlebars.registerHelper('eq', (op1, op2) => op1 === op2);
Handlebars.registerHelper('neq', (op1, op2) => op1 !== op2);

Handlebars.registerHelper("mul", (val, mul, options) => {
    return Math.floor(val * mul);
});

Handlebars.registerHelper('gmap', function(coordinate) {
    return gmapUrl(coordinate);
});

Handlebars.registerHelper('sympos', function(offset, idx) {
    return (offset + idx) * 32;
});

Handlebars.registerHelper('fmtEle', function(ele) {
    return ele.toFixed(1);
});

Handlebars.registerHelper('fmtNum', function(n, digits) {
    return n.toFixed(digits);
});

Handlebars.registerHelper('fmtTime', function(time) {
    return time;
    //return moment? moment.format('YYYY-MM-DD HH:mm:ss'): '-';
});

Handlebars.registerHelper('fmtDir', function(dir) {
    switch(dir){
        case "N":   return "↑";
        case "NNE": return "↗↑";
        case "NE":  return "↗";
        case "ENE": return "↗→";
        case "E":   return "→";
        case "ESE": return "→↘";
        case "SE":  return "↘";
        case "SSE": return "↘↓";
        case "S":   return "↓";
        case "SSW": return "↙↓"
        case "SW":  return "↙";
        case "WSW": return "↙←"
        case "W":   return "←";
        case "WNW": return "↖←";
        case "NW":  return "↖";
        case "NNW": return "↖↑";
        default:    return "";
    }
});

Handlebars.registerHelper("selop", (value, /*selected,*/ text, attrs, options)=>{
    //if(value === selected)
    //    attrs += " selected";
    return new Handlebars.SafeString(`<option value="${value}" ${attrs}>${text}</option>`);
});

Handlebars.registerHelper("colorcode", (color, options)=>{
    return colorCode(color);
});

export const colorboardItems = Handlebars.compile(`
    <div class="pop-colorboard-items">
    {{#each colors}}
        <div class="pop-colorboard-item color-item" style="background-color:{{colorcode this}}" title="{{this}}"></div>
    {{/each}}
    </div>
`);

Handlebars.registerHelper("colorboardItems", (options)=>{
    return new Handlebars.SafeString(colorboardItems({
        colors: [
            'White',     'Yellow',    'Cyan',     'Magenta',
            'LightGray', 'DarkYellow','DarkCyan', 'DarkMagenta',
            'DarkGray',  'Green',     'Blue',     'Red',
            'Black',     'DarkGreen', 'DarkBlue', 'DarkRed',
        ]
    }));
});


const coordsysMenu = Handlebars.compile(`
    <select class="{{cls}}" dir="ltr">
        {{selop ''         '-'             'disabled hidden'}}
        {{selop 'findspot' '&#x26F0; 山岳' ''}}
        {{selop 'wgs84'    'WGS84'         ''}}
        {{selop 'twd97'    'TWD97'         ''}}
        {{selop 'twd67'    'TWD67'         ''}}
        {{selop 'taipower' '電力座標'      ''}}
        {{selop 'twd97_6'  'TWD97&#x3285;' ''}}
        {{selop 'twd67_6'  'TWD67&#x3285;' ''}}
        {{selop 'twd97_8'  'TWD97&#x3287;' ''}}
        {{selop 'twd67_8'  'TWD67&#x3287;' ''}}
    </select>`
);  /*這邊不要換行 不然會多一個空白*/

Handlebars.registerHelper("coordsysMenu", (cls, options)=>{
    return new Handlebars.SafeString(coordsysMenu({cls}));
});

export const spotItem = Handlebars.compile(`
    <li class="goto-spot-item">
        <span class="goto-spot-name">{{name}}</span>
        <span class="goto-spot-info">
            <span class="goto-spot-info-ele">高度: {{fmtNum ele 0}} m</span>
            <span class="goto-spot-info-dist">距離: {{fmtNum dist 2}} km</span>
            <span class="goto-spot-info-dir">{{fmtDir dir}}</span>
        </span>
    </li>
`);

export const popContent = Handlebars.compile(`
    <div class="pop-trk">
        <fieldset class="pop-trk-tool">
            <!--<legend>track</legend>-->
            <legend>
            <button class="pop-tool-rm-trk" title="Remove Track"><i class="fa-solid fa-trash-can"></i></button>
            <button class="pop-tool-split-trk" title="Split Track"><i class="fa-solid fa-scissors"></i></button>
            <button class="pop-tool-join-trk" title="Join Track"><i class="fa-solid fa-link"></i></button>
            </legend>
        </fieldset>
        <div class="pop-trk-header">
            <span class="pop-trk-color color-item"></span>
            <span class="pop-trk-name-wrap"><span class="pop-trk-name" contenteditable="true" data-placeholder="NAME"></span></span>
            <span class="pop-trk-seg-sn"></span>
        </div>
        <div>
            <span class="pop-desc pop-trk-desc" contenteditable="true" data-placeholder="Description for the track">{{desc}}</span>
        </div>
        <div class="progbar pop-trk-progbar"><div><span><!--numerator--></span></div><span><!--denominator--></span></div>
    </div>
    <div class="pop-colorboard glassmophism hidden">
        {{colorboardItems}}
    </div>

    <!-------------- Wpt or Trkpt -------------->
    <div class="pop-pt">
        <fieldset class="pop-pt-tool">
            <button class="pop-tool-mk-wpt" title="Make Wpt"><i class="fa-solid fa-map-pin"></i></button>
            <button class="pop-tool-rm-wpt" title="Delete Wpt"><i class="fa-solid fa-trash-can"></i></button>
        </fieldset>

        <div class="pop-pt-header">
            <img class="pop-pt-sym" width="24" heigh="24" src="{{sym}}"><!--
        --><span class="pop-pt-name" contenteditable="true" data-placeholder="NAME">{{name}}</span>
            <!--<input type="text" class="pop-pt-name" value="{{name}}">-->
        </div>
        <div class="pop-symboard glassmophism hidden"></div>

        <div>
            <span class="pop-desc pop-pt-desc" contenteditable="true" data-placeholder="Description for the pt">{{desc}}</span>
        </div>

        <div class="pop-pt-coord" data-pt-coord="{{coordinate}}">
            {{coordsysMenu "pop-pt-coord-title"}}
            <span class="pop-pt-coord-value">N/A</span>
            <a class="pop-pt-gmap" href="{{gmap coordinate}}" target="_blank">
                <img src="./images/googleg.png" alt="Google G">
                <!--<i class="fa-brands fa-google"></i>-->
            </a>
        </div>

        <div class="pop-pt-ele">
            <span class="pop-pt-ele-title">ELE.</span>
            <span class="pop-pt-ele-value" contenteditable="true" data-placeholder="0.0">{{fmtEle ele.value}}</span> m
            <!--<input type="text" class="pop-pt-ele-value" pattern="[0-9]+([\.][0-9]+)?" value="{{fmtEle ele.value}}"> m-->
            <span class="pop-pt-ele-est">(est.)</span>
        </div>

        <div class="pop-pt-time">
            <span class="pop-pt-time-title">TIME</span>
            <span class="pop-pt-time-value">{{fmtTime time}}</span>
        </div>

        <footer class="sym-copyright">&copy; The icon made by
            <a class="sym-maker" href="{{symbol/maker/url}}" target="_blank">{{symbol/maker/title}}</a> from
            <a class="sym-provider" href="{{symbol/provider/url}}" target="_blank">{{symbol/provider/title}}</a> is licensed by
            <a class="sym-license" href="{{symbol/license/url}}" target="_blank">{{symbol/license/title}}</a>
        </footer>
    </div>
`);

export const license_pd = Handlebars.compile(`
    <i class="fa-brands fa-creative-commons-pd"></i>
`);
export const license_cc_by = Handlebars.compile(`
    <i class="fa-brands fa-creative-commons"></i><i class="fa-brands fa-creative-commons-by"></i>
`);
export const license_cc_by_sa= Handlebars.compile(`
    <i class="fa-brands fa-creative-commons"></i><i class="fa-brands fa-creative-commons-by"></i><i class="fa-brands fa-creative-commons-sa"></i>
`);

Handlebars.registerHelper("popContent", (data, options)=>{
    data = Object.assign({
        name: '',
        desc: '',
        coordsys: '',
        coordinate: [0, 0],
        time: undefined,
        ele: {
            value: 0,
            est: false,
        },
        symbol: {
            maker: { title: '', url: '' },
            provider: { title: '', url: '' },
            license: { title: '', url: '' },
        }
    }, data);
    return new Handlebars.SafeString(popContent(data));
});

export const symboardItem = Handlebars.compile(`
    {{#each symbols}}
        <div class="pop-symboard-item {{#if ../offset}}extra{{/if}}" title="{{name}}">
            <div class="pop-symboard-item-img" style="background-position-x:-{{sympos ../offset @index}}px"></div>
        </div>
    {{/each}}
`);

Handlebars.registerHelper("symboardItem", (offset, symbols, options) => {
    return new Handlebars.SafeString(symboardItem({offset, symbols}));
});

export const symboard = Handlebars.compile(`
    <div class="pop-symboard-items">
        {{symboardItem             0 basics}}
        {{symboardItem basics.length extras}}
    </div>
    <div class="pop-symboard-footer">
        <label for="pop-symboard-filter"><i class="fa-solid fa-magnifying-glass"></i></label>
        <input type="text" id="pop-symboard-filter" class="pop-symboard-filter" placeholder="Search...">
    </div>
`);

// ly-opt: the option for each layer
// ly-attr: the attribute shared by all layers
// ly-ctrl: the interactive ctonrol
// NOTE: ly-body is used to keep the width of desc, and ly-opt-checked is used to css for the whole layer. So, ly-opt-checked and ly-opt-desc do NOT in the same layer.
export const mkLayer = Handlebars.compile(`
    {{#with layer}}
    <li data-layer-id="{{id}}" data-layer-type="{{type}}" data-layer-url="{{url}}" >
        <input type="checkbox" class="ly-ctrl ly-opt ly-opt-checked" id="ly-{{id}}" {{#if checked}}checked{{/if}}><!--
     --><span class="ly-body"><!--
         --><label class="ly-opt ly-opt-desc" for="ly-{{id}}">{{desc}}</label>
            <button class="ly-ctrl ly-attr ly-attr-spy   {{#if spy}}enabled{{/if}}" {{#if legend}}hidden{{/if}}><i class="fa-solid fa-earth-asia"></i></button>
            <button class="ly-ctrl ly-opt ly-opt-seeable {{#if seeable}}enabled{{/if}} {{#if (eq seeable 'filtered')}}filtered{{/if}}" {{#if (undefined seeable)}}hidden{{/if}}>
                <span class="seeable-icon-normal"><i class="fa-solid fa-eye"></i></span>
                <span class="seeable-icon-filtered"><i class="fa-solid fa-eye-low-vision"></i></span>
            </button>
        </span>
        <input type="number" class="ly-ctrl ly-opt ly-opt-opacity" max="100" min="0" step="5" value="{{mul opacity 100}}">
        <i class="fa-solid fa-percent"></i>
        {{#if (isdefined seefilter)}}{{filterPanel seefilter}}{{/if}}
    </li>
    {{/with}}
`);

Handlebars.registerHelper("mkLayer", (layer, spy, options) => {
    layer.spy = (spy.id == layer.id);   // set the attribute(virtual option) to the layer
    return new Handlebars.SafeString(mkLayer({layer}));
});
/*
Handlebars.registerHelper("layer", (layer, options) => {
    const {id, type, url, desc, checked, opacity} = layer;
    return new Handlebars.SafeString(`
        <li data-layer-id="${id}" data-layer-type="${type}" data-layer-url="${url}">
            <input class="ly-checked" type="checkbox" ${checked? 'checked': ''}><!--
         --><span class="ly-desc">${desc}</span>
            <input class="ly-opacity" type="number" max="100" min="0" step="5" value="${Math.floor(opacity*100)}">
            <i class="fa-solid fa-percent"></i>
        </li>
`)});
*/

export const settings = Handlebars.compile(`
    <div class="settings-ctrl ol-control">
        <button class="btn-toggle"><i class="fa-solid fa-gear"></i></button>
    </div>
    <div class="settings-main">
        <div class="tab">
            <span class="tablink" data-content="#setting-layers">圖層</span>
            <span class="tablink" data-content="#setting-opts">設定</span>
            <span class="tablink" data-content="#setting-about">關於</span>
        </div>

        <div class="tabcontent" id="setting-layers">
            <ul class="layer-legend">
                {{#each layers}}
                    {{#if legend}}
                        {{mkLayer this}}
                    {{/if}}
                {{/each}}
            </ul>
            <ul class="layer-base">
                {{#each layers}}
                    {{#unless legend}}
                        {{mkLayer this ../spy}}
                    {{/unless}}
                {{/each}}
            </ul>
        </div>

        <div class="tabcontent" id="setting-opts">
            <!----------------------------- Waypoint --------------------------------------->
            <fieldset class="opt-group">
                <legend class="opt-header">Waypoint</legend>
                <!----------------------------- font size --------------------------------------->
                <ul class="opt-item">航點名稱
                    <li>
                        <label for="wpt-fontsize">字型大小</label>
                        <input type="number" id="wpt-fontsize" name="wpt-fontsize" min="1" max="64" />
                    </li>
                </ul>
                <!----------------------------- display --------------------------------------->
                <ul class="opt-item">顯示方式
                    <li>
                        <input type="radio" id="wpt-display-need" name="wpt-display" value="need" />
                        <label for="wpt-display-need">Always</label>
                    </li>
                    <li>
                        <input type="radio" id="wpt-display-none" name="wpt-display" value="none" />
                        <label for="wpt-display-none">None</label>
                    </li>
                    <li>
                        <input type="radio" id="wpt-display-auto" name="wpt-display" value="auto" />
                        <label for="wpt-display-auto">Auto</label>
                        <button id="wpt-display-auto-zoom">使用目前縮放值</button>
                    </li>
                </ul>
            </fieldset>
            <!----------------------------- Track --------------------------------------->
            <fieldset class="opt-group">
                <legend class="opt-header">Track</legend>
                <ul class="opt-item">航線箭號
                    <li>
                        <label for="trk-arrow-max-num">最大數量</label>
                        <input type="number" id="trk-arrow-max-num" min="0" max="999" />
                        <label for="trk-arrow-max-num">(0: disable)</label>
                    </li>
                    <li class="hidden">
                        <label for="trk-arrow-interval">每</label>
                        <input type="number" id="trk-arrow-interval" min="1" max="999"/>
                        <label for="trk-arrow-interval">個航跡點標識</label>
                    </li>
                    <li class="hidden">
                        <label for="trk-arrow-radius">箭頭大小</label>
                        <input type="number" id="trk-arrow-radius" min="1" max="99"/>
                    </li>
                </ul>

                <!---------------------------- elevation profile ------------------------------>
                <ul class="opt-item">高度剖面圖 自動顯示
                    <li>
                        <input type="radio" id="eleprof-auto-always" name="eleprof-auto" value="always" />
                        <label for="eleprof-auto-always">Always</label>
                    </li>
                    <li>
                        <input type="radio" id="eleprof-auto-none" name="eleprof-auto" value="none" />
                        <label for="eleprof-auto-none">None</label>
                    </li>
                    <li>
                        <input type="radio" id="eleprof-auto-once" name="eleprof-auto" value="once" />
                        <label for="eleprof-auto-once">Once</label>
                    </li>
                </ul>
            </fieldset>
        </div>

        <div class="tabcontent" id="setting-about">
            <span>使用手冊</span> <a href="https://github.com/dayanuyim/trekkr/blob/dev/MANUAL-zh.md" target="_blank">中文</a>
        </div>

    </div>
`);

export const toolbarSide = Handlebars.compile(`
    <div class="ol-control">
        <button class="ctrl-btn spy-btn" title="Spy Mode"><i class="fa-solid fa-earth-asia"></i></button>
    </div>
`);
Handlebars.registerHelper("toolbarSide", ()=>{
    return new Handlebars.SafeString(toolbarSide());
});

const filterRow = Handlebars.compile(`
    <div class="filter-row" data-attr="{{attr}}">
        <input  type="checkbox" class="filter-row-en" id="filter-row-en-{{uid}}" />
        <label                                       for="filter-row-en-{{uid}}">{{attr}}</label>
        <input  type="text"     class="filter-row-text" />
        <button type="button"   class="filter-row-regex" title="use regex">.*</button>
    </div>
`);
Handlebars.registerHelper("filterRow", (attr)=>{
    return new Handlebars.SafeString(filterRow({
        attr,
        uid: Math.floor(Math.random() * 1000000),  //just for label[for] to work, no need to set a stable id
    }));
});

const filterPanel = Handlebars.compile(`
    {{#with filter}}
    <div class="filter-panel glassmophism" hidden>
        <div class="tab">
            {{#if (isdefined wpt)}}
                <span class="tablink" data-content=".filter-wpt">Waypoint</span>
            {{/if}}
            {{#if (isdefined trk)}}
                <span class="tablink" data-content=".filter-trk">Track</span>
            {{/if}}
        </div>

        {{#if (isdefined wpt)}}
        {{#with wpt}}
        <div class="tabcontent filter-wpt">
            {{filterRow "name"}}
            {{filterRow "desc"}}
            {{filterRow "sym"}}
        </div>
        {{/with}}
        {{/if}}

        {{#if (isdefined trk)}}
        {{#with trk}}
        <div class="tabcontent filter-trk">
            {{filterRow "name"}}
            {{filterRow "desc"}}
        </div>
        {{/with}}
        {{/if}}

        <!--
        <div class="footer">
            <div class="filter-force">
                <input type="checkbox" class="filter-force"/>
                <label for="filter-force" title="Filter all including the user layer">all layers</label>
            </div>
        </div>
        -->
    </div>
    {{/with}}
`);

Handlebars.registerHelper("filterPanel", (filter)=>{
    return new Handlebars.SafeString(filterPanel({filter}));
});


export const toolbarTop = Handlebars.compile(`
    <div class="ol-control">
        <button class="ctrl-btn ctrl-btn-whereami" title="Where Am I"><i class="fa-solid fa-house-user"></i></button>
    </div>

    <div class="ol-control">
        <button class="ctrl-btn ctrl-btn-goto" title="Goto..."><i class="fa-solid fa-crosshairs"></i></button><!--
     --><div class="goto-panel"><!--
         -->{{coordsysMenu "goto-coordsys"}}<!--
         --><input type="text" class="goto-txt" placeholder="X, Y"/><!--
         --><span class="goto-aux">
                <button class="goto-aux-clear">清除</button>
                <button class="goto-aux-run">搜尋</button>
            </span>
            <ul class="goto-spot-list"></ul>
            <button class="goto-spot-more">顯示更多...</button>
        </div>
    </div>
`);
Handlebars.registerHelper("toolbarTop", ()=>{
    return new Handlebars.SafeString(toolbarTop());
});

const overlays = Handlebars.compile(`
<div id="pt-popup" class="ol-popup">
    <div class="pop-resizer">
        <div class="pop-resizer-handler"></div>
        <div class="pop-resizer-content pop-image">
            <a href="#" class="pop-closer"></a>
            <div class="pop-content" tabindex="0">
                {{popContent}}
            </div>
        </div>
    </div>
</div>
<div id="trkseg-pt" class=""></div>
`);

Handlebars.registerHelper("overlays", ()=> new Handlebars.SafeString(overlays()));

export const main = Handlebars.compile(`
    <div style="display:none">{{overlays}}</div>

    <div class="settings collapsed"></div>

    <div class="toolbar toolbar-side">{{toolbarSide}}</div>
    <div class="toolbar toolbar-top">{{toolbarTop}}</div>
    <div class="toolbar toolbar-bottom">
        <div id="tool-eleprof"></div>
    </div>

    <div id="ctx-menu" class="ctx-menu">{{ctxMenuItems}}</div>

    <div id="map" class="ol-map-container"></div>
`);

const ctxMenuItems = Handlebars.compile(`
    <div class="ctx-item"><a class="item-open-files"><i class="fa-solid fa-file-circle-plus"></i>匯入檔案...</a>
        <input type="file" id="open-files" multiple hidden>
    </div>
    <div class="ctx-item-bar"></div>
    <div class="ctx-item"><a class="item-gmap" target="_blank"><i class="fa-brands fa-google"></i>GoogleMap&nbsp;Here</a></div>
    <div class="ctx-item"><a class="item-add-wpt"><i class="fa-solid fa-location-dot"></i>新增航點</a></div>
    <div class="ctx-item ctx-item-group"><a class="item-wpt-sym"><i></i>重設航點圖示</a>
        <div class="ctx-submenu">
            <div class="ctx-item"><a class="item-wpt-sym-rule"><i class="fa-solid fa-spell-check"></i>套用規則</a></div>
            <div class="ctx-item"><a class="item-wpt-sym-dot"><i class="fa-solid fa-circle" style="font-size:10px"></i>設為圓點</a></div>
        </div>
    </div>
    <div class="ctx-item-bar"></div>
    <div class="ctx-item ctx-item-group"><a class="item-split-track"><i class="fa-solid fa-scissors"></i>分割航段...</a>
        <div class="ctx-submenu">
            <div class="ctx-item"><a class="item-split-tracks-days">依每日</a></div>
        </div>
    </div>
    <div class="ctx-item"><a class="item-promote-trksegs"><i class="fa-solid fa-route"></i>所有航段轉為航跡</a></div>
    <div class="ctx-item-bar"></div>
    <div class="ctx-item"><a class="item-save-img"><i class="fa-solid fa-crop-simple"></i>匯出圖檔<span class="item-subicon"><i class="fa-solid fa-rotate-right"></i></span></a></div>
    <div class="ctx-item"><a class="item-save-gpx"><i class="fa-solid fa-file-contract"></i>匯出&nbsp;GPX&nbsp;航跡檔</a></div>
`);
Handlebars.registerHelper("ctxMenuItems", ()=>{
    return new Handlebars.SafeString(ctxMenuItems());
});
