// Permit class OOP

export class Permit {
    constructor({ permitNumber, type, issuedDate, expirationDate, status = "ACTIVE", notes = null }) {
        this.permitNumber = permitNumber;
        this.type = type;
        this.issuedDate = issuedDate;
        this.expirationDate = expirationDate;
        this.status = status;
        this.notes = notes;
    }
    getPermitNumber() {
        return this.permitNumber;
    }

    getDaysRemaining() {
        const now = new Date();
        const exp = new Date(this.expirationDate);
        const diffMs = exp - now;
        return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    }

  // Subclasses can can now override the orginal checklist
    getChecklist() {
        return ["Review general compliance", "Confirm permit posted onsite"];
    }

  // The reports page will use this
    getChecklistPreview() {
        return this.getChecklist();
    }
}

export class BuildingPermit extends Permit {
    getChecklist() {
    return [
            "Check if foundation inspection passed",
            "Confirm framing inspection is scheduled",
            "Verify structural plans approved",
        ];
    }
}

export class ElectricalPermit extends Permit {
    getChecklist() {
    return [
        "Verify rough-in electrical inspection scheduled",
        "Confirm panel labeling meets code",
        "Confirm GFCI/AFCI requirements met",
        ];
    }
}

export class PlumbingPermit extends Permit {
    getChecklist() {
    return [
        "Ensure rough plumbing inspection scheduled",
        "Confirm pressure test completed if applicable",
        "Confirm backflow device compliant",
        ];
    }
}

// helper function - this is optional to be fair
export function makePermit(data) {
    switch (data.type) {
        case "BUILDING":
        return new BuildingPermit(data);
        case "ELECTRICAL":
        return new ElectricalPermit(data);
        case "PLUMBING":
        return new PlumbingPermit(data);
        default:
        return new Permit(data);
    }
}