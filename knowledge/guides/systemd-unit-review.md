# Systemd service isolation and policy evidence

## Model

A unit is a system manager object, not simply a process or a configuration file. A service may have a vendor unit, local overrides and drop-in fragments. A manager can expose resolved property values even when the unit is not running. A loaded unit does not establish that its process exists or that the settings are enforced by the kernel for every descendant.

The local ARX diagnostic asks the system manager for one explicit, canonical `.service` ID and a fixed set of properties. It does not retrieve the service command, environment, paths, credentials, or arbitrary properties. The user must confirm the unit role and source. An imported extract can describe another authorized system; the local collector is never called for mission hosts.

## Interpret the controls in context

- `NoNewPrivileges` concerns acquisition of new privileges on execution; it does not remove existing privileges or authorize resources.
- `PrivateTmp`, `PrivateDevices` and `PrivateNetwork` concern different namespaces or resource views. The application may deliberately need shared temporary storage, a device or network access. The correct expectation depends on the approved role.
- `ProtectSystem` and `ProtectHome` are different filesystem protection declarations; their modes are not interchangeable. Exceptions, mount namespaces and other directives can change the actual view.
- `ProtectKernelTunables`, `ProtectKernelModules`, `ProtectKernelLogs` and `ProtectControlGroups` concern different interfaces. A declaration does not prove that the manager, kernel and deployment context support the intended behavior.
- `RestrictSUIDSGID`, `RestrictRealtime`, `LockPersonality` and `MemoryDenyWriteExecute` concern different process operations. Compatibility with runtimes, JIT compilers and workload requirements must be assessed by the service owner.
- `DynamicUser` concerns manager-assigned identity and lifetime. It is not a substitute for reviewing resource ownership and the actual service context.

There is no universal safe value for every unit and no claim that the selected controls are exhaustive. A policy must be approved for the exact role, distribution, service version and execution context. Avoid copying a baseline from an unrelated workload.

## Evidence and evaluation

Use the canonical unit ID, capture source, time, policy ID and revision. Select a policy that defines exact accepted modes or an approved set of modes; `present` only confirms that a recognized value was declared. Unknown modes, absent values and unsupported properties are not negative findings. ARX rejects unexpected keys and duplicate properties rather than silently accepting a mixed extract. The original source SHA-256 identifies the bytes, not the authenticity of the source.

Compare the declared property with the owner-approved expectation. A difference is a policy review item, not an exploit, effective access decision or automatically confirmed finding. A satisfied check is not an overall security score. For an operational conclusion, the owner must establish runtime state, relevant platform support, other applicable controls and any exceptions separately. Preserve the capture and policy independently; the saved summary omits values.

## Quick reference

1. Establish service role and source scope; use an exact canonical service ID.
2. Collect or import the minimized property extract, never the full unit environment or command line.
3. Review the policy identity and version, and validate both source scopes.
4. Review satisfied, different and unresolved controls; document exceptions and limitations.
5. Export the minimized summary or attach an imported documentary review to the existing investigation. A local review remains separate from remote mission inventory.

Reference: `systemctl(1)` (`show` and property selection), `systemd.exec(5)` (sandbox directives). The installed version's manuals govern actual support.
