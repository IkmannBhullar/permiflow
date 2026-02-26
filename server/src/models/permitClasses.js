// The base class, subclasses and polymorphism thru overriden instance methods

export class Permit{
    constructor({ type, permitNumber, issuedDate, expirationDate, status = 'ACTIVE', notes = null }) {
        
        this.type = type;
        this.permitNumber = permitNumber;
        this.issuedDate = issuedDate;
        this.expirationDate = expirationDate;
        this.status = status;
        this.notes = notes;
    }

    getComplianceNotes() { //subclass will override this, polymorphism
        return "Compliance review needed for general permit"
    }

    // helper is shared
    isExpiringWithin(days) {
        const exp = new Date(this.expirationDate);
        const now = new Date();
        const limit = new Date(now);
        limit.setDate(limit.getDate() + days);
        return exp >= now && exp <= limit;
    }
}

export class BuildingPermit extends Permit {
    getComplianceNotes() {
        return "Building permit: review and confirm structure and framing inpections are scheduled";
    }
}

export class ElectricalPermit extends Permit {
    getComplianceNotes() {
        return "Electrical permit: review and confirm rough-in + final electrical inspection is scheduled";
    }
}

export class PlumbingPermit extends Permit {
    getComplianceNotes() {
        return "Plumbing permit: review and confirm pressure test and final plumbinginspection is scheduled";
    }
}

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