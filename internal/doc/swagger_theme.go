package doc

const DarkTheme = `
const style = document.createElement("style");

style.textContent = ` + "`" + `
/* Global */
body, .swagger-ui {
    background: #1B1F23 !important;
    color: #E6EDF3 !important;
}

/* Header */
.swagger-ui .topbar {
    background: #171B20 !important;
}

/* Main title */
.swagger-ui .info .title,
.swagger-ui .info p,
.swagger-ui .info li {
    color: #E6EDF3 !important;
}

/* Servers */
.swagger-ui .scheme-container {
    background: #252B32 !important;
    box-shadow: none !important;
    border-bottom: 1px solid #3A424B;
}

/* Tags */
.swagger-ui .opblock-tag {
    color: #E6EDF3 !important;
    border-bottom: 1px solid #3A424B !important;
}

.swagger-ui .opblock-tag:hover {
    background: #252B32 !important;
}

/* Operations */
.swagger-ui .opblock {
    box-shadow: none !important;
}

/* GET */
.swagger-ui .opblock.opblock-get {
    background: rgba(97, 175, 254, .10) !important;
    border-color: #61AFFE !important;
}

/* POST - Spring Green */
.swagger-ui .opblock.opblock-post {
    background: rgba(109, 179, 63, .12) !important;
    border-color: #6DB33F !important;
}

/* PUT */
.swagger-ui .opblock.opblock-put {
    background: rgba(240, 173, 78, .10) !important;
    border-color: #F0AD4E !important;
}

/* DELETE */
.swagger-ui .opblock.opblock-delete {
    background: rgba(217, 83, 79, .10) !important;
    border-color: #D9534F !important;
}

/* Method badges */
.swagger-ui .opblock.opblock-get .opblock-summary-method {
    background: #61AFFE !important;
}

.swagger-ui .opblock.opblock-post .opblock-summary-method {
    background: #6DB33F !important;
}

.swagger-ui .opblock.opblock-put .opblock-summary-method {
    background: #F0AD4E !important;
}

.swagger-ui .opblock.opblock-delete .opblock-summary-method {
    background: #D9534F !important;
}

/* Expanded operations */
.swagger-ui .opblock .opblock-section-header {
    background: #303740 !important;
    box-shadow: none !important;
}

.swagger-ui .opblock-body {
    background: #252B32 !important;
}

/* Inputs */
.swagger-ui input,
.swagger-ui textarea,
.swagger-ui select {
    background: #171B20 !important;
    color: #E6EDF3 !important;
    border: 1px solid #3A424B !important;
}

/* Buttons */
.swagger-ui .btn.execute {
    background: #6DB33F !important;
    border-color: #6DB33F !important;
    color: #FFFFFF !important;
}

.swagger-ui .btn.authorize {
    color: #6DB33F !important;
    border-color: #6DB33F !important;
}

.swagger-ui .btn.authorize svg {
    fill: #6DB33F !important;
}

/* Models */
.swagger-ui section.models {
    background: #252B32 !important;
    border-color: #3A424B !important;
}

.swagger-ui section.models h4,
.swagger-ui .model-title,
.swagger-ui .model {
    color: #E6EDF3 !important;
}

.swagger-ui .model-container,
.swagger-ui .model-box {
    background: #303740 !important;
}

/* Tables */
.swagger-ui table thead tr th,
.swagger-ui table tbody tr td {
    color: #E6EDF3 !important;
    border-color: #3A424B !important;
}

/* Text */
.swagger-ui .parameter__name,
.swagger-ui .response-col_description,
.swagger-ui .response-col_status,
.swagger-ui label,
.swagger-ui .opblock-summary-description {
    color: #E6EDF3 !important;
}

/* Links */
.swagger-ui a {
    color: #6DB33F !important;
}

/* Code blocks */
.swagger-ui .highlight-code,
.swagger-ui pre,
.swagger-ui .microlight {
    background: #171B20 !important;
    color: #E6EDF3 !important;
}

/* Try it out button */
.swagger-ui .try-out__btn {
    color: #ffffff !important;
    background: #2563eb !important;
    border-color: #2563eb !important;
}

.swagger-ui .try-out__btn:hover {
    background: #1d4ed8 !important;
    border-color: #1d4ed8 !important;
}

/* Example Value / Model tabs */
.swagger-ui .tab li,
.swagger-ui .tab li button,
.swagger-ui .tab li button span {
    color: #e6edf3 !important;
}

.swagger-ui .tab li.active button {
    color: #ffffff !important;
    border-bottom-color: #6db33f !important;
}

/* Texts and labels */
.swagger-ui .opblock-description-wrapper p,
.swagger-ui .parameters-col_description,
.swagger-ui .response-col_description,
.swagger-ui .response-col_status,
.swagger-ui .responses-inner h4,
.swagger-ui .responses-inner h5,
.swagger-ui .response-control-media-type__accept-message,
.swagger-ui .model-title,
.swagger-ui .model,
.swagger-ui .prop-name,
.swagger-ui .prop-type,
.swagger-ui .parameter__name,
.swagger-ui .parameter__type,
.swagger-ui .parameter__in,
.swagger-ui .tab-header,
.swagger-ui .model-box,
.swagger-ui .markdown p,
.swagger-ui .renderedMarkdown p {
    color: #e6edf3 !important;
}

/* Example Value / Model inactive text */
.swagger-ui .tab li button {
    opacity: 1 !important;
}

/* Response headers */
.swagger-ui .responses-wrapper,
.swagger-ui .responses-inner,
.swagger-ui .responses-table {
    color: #e6edf3 !important;
}

/* Try it out section */
.swagger-ui .opblock .opblock-section-header h4,
.swagger-ui .opblock .opblock-section-header label {
    color: #e6edf3 !important;
}
` + "`" + `;

document.head.appendChild(style);
`
