import { describe, expect, it } from "vitest";

import {
  INSTALL_SOURCES,
  managerForPath,
  PACKAGE_MARKER,
  PACKAGED_BINARY,
  packageRemoveHint,
  packageUpgradeHint,
  packagedUpdateRefusal,
  parseInstallSource,
  readInstallSource,
  readShadowedPackage,
  shadowedPackageNotice,
} from "./install-source.js";

describe("readInstallSource", () => {
  const marker = (text: string | undefined) => (path: string) =>
    path === PACKAGE_MARKER ? text : undefined;

  it("names the package when the packaged binary runs and the marker says so", () => {
    for (const source of ["deb", "rpm", "aur"] as const) {
      expect(
        readInstallSource({
          platform: "linux",
          execPath: PACKAGED_BINARY,
          readFile: marker(`${source}\n`),
        }),
      ).toBe(source);
    }
  });

  it("ignores the marker for a binary installed anywhere else", () => {
    // An install.sh copy on a machine that also has the package.
    expect(
      readInstallSource({
        platform: "linux",
        execPath: "/home/op/.local/bin/eitny-agent",
        readFile: marker("deb\n"),
      }),
    ).toBeUndefined();
    expect(
      readInstallSource({
        platform: "linux",
        execPath: "/usr/bin/node",
        readFile: marker("deb\n"),
      }),
    ).toBeUndefined();
  });

  it("is Linux only", () => {
    expect(
      readInstallSource({
        platform: "darwin",
        execPath: PACKAGED_BINARY,
        readFile: marker("deb\n"),
      }),
    ).toBeUndefined();
  });

  it("is undefined without a marker or with one it does not know", () => {
    expect(
      readInstallSource({
        platform: "linux",
        execPath: PACKAGED_BINARY,
        readFile: marker(undefined),
      }),
    ).toBeUndefined();
    expect(
      readInstallSource({
        platform: "linux",
        execPath: PACKAGED_BINARY,
        readFile: marker("snap\n"),
      }),
    ).toBeUndefined();
  });
});

describe("package managers, known by the binary's path", () => {
  const none = () => undefined;
  const cases: ReadonlyArray<[NodeJS.Platform, string, string]> = [
    ["darwin", "/opt/homebrew/lib/node_modules/@eitnyai/atag-darwin-arm64/eitny-agent", "npm"],
    ["linux", "/home/op/.npm-global/lib/node_modules/@eitnyai/atag-linux-x64/eitny-agent", "npm"],
    [
      "win32",
      "C:\\Users\\op\\AppData\\Roaming\\npm\\node_modules\\@eitnyai\\atag-win32-x64\\eitny-agent.exe",
      "npm",
    ],
    ["darwin", "/opt/homebrew/Cellar/atag/0.7.1/libexec/eitny-agent", "homebrew"],
    ["darwin", "/usr/local/Cellar/atag/0.7.1_1/libexec/eitny-agent", "homebrew"],
    ["win32", "C:\\Users\\op\\scoop\\apps\\eitny-agent\\0.7.1\\eitny-agent.exe", "scoop"],
    ["win32", "D:\\tools\\Scoop\\apps\\eitny-agent\\current\\eitny-agent.exe", "scoop"],
    [
      "win32",
      "C:\\Users\\op\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Eitny.EitnyAgent.CLI_Microsoft.Winget.Source_8wekyb3d8bbwe\\eitny-agent.exe",
      "winget",
    ],
    ["win32", "C:\\Users\\op\\AppData\\Local\\Microsoft\\WinGet\\Links\\atag.exe", "winget"],
    // mise, archive's top-level <slug>/ kept or stripped (ATO-1485).
    [
      "linux",
      "/home/op/.local/share/mise/installs/github-eitnyai-eitnyagent/0.8.0/linux-x64/eitny-agent",
      "mise",
    ],
    [
      "darwin",
      "/Users/op/.local/share/mise/installs/github-EitnyAi-EitnyAgent/0.8.0/eitny-agent",
      "mise",
    ],
    [
      "win32",
      "C:\\Users\\op\\AppData\\Local\\mise\\installs\\github-eitnyai-eitnyagent\\0.8.0\\eitny-agent.exe",
      "mise",
    ],
    // aqua's package directory: <tag>/<asset>/<slug>/eitny-agent.
    [
      "linux",
      "/home/op/.local/share/aquaproj-aqua/pkgs/github_release/github.com/EitnyAi/EitnyAgent/v0.8.0/eitny-agent-linux-x64.tar.gz/linux-x64/eitny-agent",
      "aqua",
    ],
    [
      "darwin",
      "/Users/op/.local/share/aquaproj-aqua/pkgs/github_release/github.com/EitnyAi/EitnyAgent/v0.8.0/eitny-agent-darwin-arm64.tar.gz/darwin-arm64/eitny-agent",
      "aqua",
    ],
    [
      "win32",
      "C:\\Users\\op\\AppData\\Local\\aquaproj-aqua\\pkgs\\github_release\\github.com\\EitnyAi\\EitnyAgent\\v0.8.0\\eitny-agent-win32-x64.zip\\eitny-agent.exe",
      "aqua",
    ],
  ];

  it("names the manager from where its copy lives", () => {
    for (const [platform, execPath, source] of cases) {
      expect(managerForPath(platform, execPath), execPath).toBe(source);
      expect(readInstallSource({ platform, execPath, readFile: none }), execPath).toBe(source);
    }
  });

  it("leaves the installers' own copies and anything else alone", () => {
    const others: ReadonlyArray<[NodeJS.Platform, string]> = [
      ["darwin", "/Users/op/.local/bin/eitny-agent"],
      ["linux", "/home/op/.local/bin/eitny-agent"],
      ["win32", "C:\\Users\\op\\AppData\\Local\\eitny-agent\\eitny-agent.exe"],
      // Node itself from Homebrew or npm: not our binary.
      ["darwin", "/opt/homebrew/Cellar/node/25.7.0/bin/node"],
      ["darwin", "/opt/homebrew/lib/node_modules/npm/bin/npm-cli.js"],
      // Somebody else's package named like ours.
      ["darwin", "/opt/homebrew/lib/node_modules/@someone/atag-darwin-arm64/eitny-agent"],
      // The Windows layouts mean nothing on another platform.
      ["linux", "/home/op/scoop/apps/eitny-agent/0.7.1/eitny-agent.exe"],
      // Another tool under mise or aqua, even one with our binary's name.
      ["linux", "/home/op/.local/share/mise/installs/node/25.7.0/bin/node"],
      ["linux", "/home/op/.local/share/mise/installs/github-someone-eitny-agent/1.0.0/eitny-agent"],
      [
        "linux",
        "/home/op/.local/share/aquaproj-aqua/pkgs/github_release/github.com/someone/eitny-agent/v1.0.0/a.tar.gz/eitny-agent",
      ],
    ];
    for (const [platform, execPath] of others) {
      expect(managerForPath(platform, execPath), execPath).toBeUndefined();
      expect(readInstallSource({ platform, execPath, readFile: none }), execPath).toBeUndefined();
    }
  });

  it("does not take a manager's name from the Linux package marker", () => {
    expect(
      readInstallSource({
        platform: "linux",
        execPath: PACKAGED_BINARY,
        readFile: (path) => (path === PACKAGE_MARKER ? "npm\n" : undefined),
      }),
    ).toBeUndefined();
  });

  it("has a label, an upgrade and a remove command for every source", () => {
    for (const source of INSTALL_SOURCES) {
      expect(packageUpgradeHint(source)).not.toBe("");
      expect(packageRemoveHint(source)).not.toBe("");
      expect(packagedUpdateRefusal(source)).toContain(packageUpgradeHint(source));
    }
    expect(packageUpgradeHint("npm")).toBe("npm install -g eitny-agent@latest");
    expect(packageUpgradeHint("homebrew")).toContain("brew upgrade atag");
    expect(packageUpgradeHint("scoop")).toBe("scoop update eitny-agent");
    expect(packageUpgradeHint("mise")).toBe("mise upgrade");
    expect(packageUpgradeHint("aqua")).toContain("aqua.yaml");
    expect(packageUpgradeHint("winget")).toBe("winget upgrade Eitny.EitnyAgent.CLI");
  });
});

describe("readShadowedPackage", () => {
  const marker = (text: string | undefined) => (path: string) =>
    path === PACKAGE_MARKER ? text : undefined;

  it("names the package when a copy from elsewhere runs beside it", () => {
    expect(
      readShadowedPackage({
        platform: "linux",
        execPath: "/home/op/.local/bin/eitny-agent",
        readFile: marker("deb\n"),
      }),
    ).toBe("deb");
  });

  it("is undefined for the packaged binary itself, off Linux, and without a package", () => {
    expect(
      readShadowedPackage({
        platform: "linux",
        execPath: PACKAGED_BINARY,
        readFile: marker("deb\n"),
      }),
    ).toBeUndefined();
    expect(
      readShadowedPackage({
        platform: "darwin",
        execPath: "/Users/op/.local/bin/eitny-agent",
        readFile: marker("deb\n"),
      }),
    ).toBeUndefined();
    expect(
      readShadowedPackage({
        platform: "linux",
        execPath: "/home/op/.local/bin/eitny-agent",
        readFile: marker(undefined),
      }),
    ).toBeUndefined();
  });

  it("the notice names the running copy, its directory and the package's path", () => {
    const text = shadowedPackageNotice("rpm", "/home/op/.local/bin/eitny-agent");
    expect(text).toContain("the rpm package");
    expect(text).toContain("/usr/bin/eitny-agent");
    expect(text).toContain("this updates only /home/op/.local/bin/eitny-agent");
    expect(text).toContain("remove /home/op/.local/bin/eitny-agent and /home/op/.local/bin/atag");
  });
});

describe("parseInstallSource", () => {
  it("trims and lower-cases, and refuses anything outside the list", () => {
    expect(parseInstallSource(" RPM\n")).toBe("rpm");
    expect(parseInstallSource("flatpak")).toBeUndefined();
    expect(parseInstallSource(undefined)).toBeUndefined();
  });
});

describe("package hints", () => {
  it("name the package manager's own commands", () => {
    expect(packageUpgradeHint("deb")).toContain("apt");
    expect(packageUpgradeHint("rpm")).toContain("dnf");
    expect(packageUpgradeHint("aur")).toContain("eitny-agent-bin");
    expect(packageRemoveHint("deb")).toBe("sudo apt remove eitny-agent");
    expect(packageRemoveHint("rpm")).toBe("sudo dnf remove eitny-agent");
    expect(packageRemoveHint("aur")).toBe("sudo pacman -R eitny-agent-bin");
  });

  it("the refusal says who installed it and what to run", () => {
    const text = packagedUpdateRefusal("deb");
    expect(text).toContain("the deb package");
    expect(text).toContain(packageUpgradeHint("deb"));
  });
});
