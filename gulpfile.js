const { src, dest } = require('gulp');

function buildIcons() {
	return src('nodes/**/*.svg').dest('dist/nodes');
}

exports.build = buildIcons;
exports['build:icons'] = buildIcons;
exports.default = buildIcons;
