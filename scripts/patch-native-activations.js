const fs = require("fs");
const path = require("path");

const packageRoot = path.resolve(
  path.dirname(require.resolve("native-activations")),
  "../..",
);

const targets = [
  path.join(
    packageRoot,
    "src/assets/StyledComponents/Nudges/Nudges.tsx",
  ),
  path.join(
    packageRoot,
    "lib/commonjs/assets/StyledComponents/Nudges/Nudges.js",
  ),
  path.join(
    packageRoot,
    "lib/module/assets/StyledComponents/Nudges/Nudges.js",
  ),
];

const replacements = [
  {
    anchor: "  nudgesQuest: {\n",
    replacement:
      "  nudgesQuest: {\n" +
      "    width: '100%',\n" +
      "    minWidth: 0,\n",
  },
  {
    anchor:
      "  iconTextQuest: {\n" +
      "    flexDirection: 'row',\n" +
      "    justifyContent: 'center',\n",
    replacement:
      "  iconTextQuest: {\n" +
      "    flex: 1,\n" +
      "    minWidth: 0,\n" +
      "    flexDirection: 'row',\n" +
      "    justifyContent: 'flex-start',\n",
  },
  {
    anchor: "  textEllipsis: {\n    margin: 0,\n",
    replacement:
      "  textEllipsis: {\n" +
      "    flexShrink: 1,\n" +
      "    minWidth: 0,\n" +
      "    margin: 0,\n",
  },
  {
    anchor: "  arrowBox: {\n    width: 20,\n",
    replacement:
      "  arrowBox: {\n" +
      "    flexShrink: 0,\n" +
      "    marginLeft: 8,\n" +
      "    width: 20,\n",
  },
];

let patchedFiles = 0;

for (const target of targets) {
  let contents = fs.readFileSync(target, "utf8").replace(/\r\n/g, "\n");

  if (contents.includes("    flexShrink: 0,\n    marginLeft: 8,\n")) {
    continue;
  }

  for (const { anchor, replacement } of replacements) {
    if (!contents.includes(anchor)) {
      throw new Error(`Could not patch ${target}: expected style block changed`);
    }

    contents = contents.replace(anchor, replacement);
  }

  fs.writeFileSync(target, contents);
  patchedFiles += 1;
}

const userHabitTargets = [
  {
    path: path.join(
      packageRoot,
      "src/Common/UserHabitNudges/PlayZoneUserHabitNuges.tsx",
    ),
    anchor: "<Text style={NudgesStyle.textEllipsis}>",
    replacement:
      "<Text\n" +
      "              style={NudgesStyle.textEllipsis}\n" +
      "              numberOfLines={1}\n" +
      '              ellipsizeMode="tail"\n' +
      "            >",
    marker: "              numberOfLines={1}\n",
  },
  {
    path: path.join(
      packageRoot,
      "src/Common/UserHabitNudges/PlayerCardUserHabitNuges.tsx",
    ),
    anchor: "<Text style={NudgesStyle.textEllipsis}>",
    replacement:
      "<Text\n" +
      "              style={NudgesStyle.textEllipsis}\n" +
      "              numberOfLines={1}\n" +
      '              ellipsizeMode="tail"\n' +
      "            >",
    marker: "              numberOfLines={1}\n",
  },
  {
    path: path.join(
      packageRoot,
      "lib/commonjs/Common/UserHabitNudges/PlayZoneUserHabitNuges.js",
    ),
    anchor: "          style: _Nudges.default.textEllipsis,\n",
    replacement:
      "          style: _Nudges.default.textEllipsis,\n" +
      "          numberOfLines: 1,\n" +
      "          ellipsizeMode: 'tail',\n",
    marker: "          numberOfLines: 1,\n",
  },
  {
    path: path.join(
      packageRoot,
      "lib/commonjs/Common/UserHabitNudges/PlayerCardUserHabitNuges.js",
    ),
    anchor: "          style: _Nudges.default.textEllipsis,\n",
    replacement:
      "          style: _Nudges.default.textEllipsis,\n" +
      "          numberOfLines: 1,\n" +
      "          ellipsizeMode: 'tail',\n",
    marker: "          numberOfLines: 1,\n",
  },
  {
    path: path.join(
      packageRoot,
      "lib/module/Common/UserHabitNudges/PlayZoneUserHabitNuges.js",
    ),
    anchor: "          style: NudgesStyle.textEllipsis,\n",
    replacement:
      "          style: NudgesStyle.textEllipsis,\n" +
      "          numberOfLines: 1,\n" +
      "          ellipsizeMode: 'tail',\n",
    marker: "          numberOfLines: 1,\n",
  },
  {
    path: path.join(
      packageRoot,
      "lib/module/Common/UserHabitNudges/PlayerCardUserHabitNuges.js",
    ),
    anchor: "          style: NudgesStyle.textEllipsis,\n",
    replacement:
      "          style: NudgesStyle.textEllipsis,\n" +
      "          numberOfLines: 1,\n" +
      "          ellipsizeMode: 'tail',\n",
    marker: "          numberOfLines: 1,\n",
  },
];

for (const target of userHabitTargets) {
  let contents = fs.readFileSync(target.path, "utf8").replace(/\r\n/g, "\n");

  if (contents.includes(target.marker)) {
    continue;
  }

  if (!contents.includes(target.anchor)) {
    throw new Error(
      `Could not patch ${target.path}: expected text element changed`,
    );
  }

  contents = contents.split(target.anchor).join(target.replacement);
  fs.writeFileSync(target.path, contents);
  patchedFiles += 1;
}

console.log(
  patchedFiles > 0
    ? `Applied native-activations mobile nudge patch to ${patchedFiles} files.`
    : "native-activations mobile nudge patch is already applied.",
);
